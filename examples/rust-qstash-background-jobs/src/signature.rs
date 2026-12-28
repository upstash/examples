//! Verifies the `Upstash-Signature` header: a JWT that QStash signs with your
//! signing key. See https://upstash.com/docs/qstash/howto/signature

use std::fmt;

use base64::{Engine, prelude::BASE64_URL_SAFE_NO_PAD};
use jsonwebtoken::{
    Algorithm, DecodingKey, Validation, decode, errors::ErrorKind, get_current_timestamp,
};
use serde::Deserialize;
use sha2::{Digest, Sha256};

#[derive(Deserialize)]
struct Claims {
    /// Base64url-encoded SHA-256 hash of the request body
    body: String,
    nbf: i64,
}

#[derive(Debug, PartialEq)]
pub enum SignatureError {
    /// The token is malformed, expired, for another URL or from another signer.
    Token(ErrorKind),
    NotValidYet,
    BodyMismatch,
}

impl fmt::Display for SignatureError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Token(kind) => write!(f, "invalid token: {kind:?}"),
            Self::NotValidYet => write!(f, "token is not valid yet"),
            Self::BodyMismatch => write!(f, "body does not match the signature"),
        }
    }
}

pub struct Receiver {
    current_key: DecodingKey,
    next_key: DecodingKey,
    validation: Validation,
}

impl Receiver {
    /// `url` is the address the messages are published to.
    pub fn new(current_key: &str, next_key: &str, url: &str) -> jsonwebtoken::errors::Result<Self> {
        let mut validation = Validation::new(Algorithm::HS256);
        validation.set_required_spec_claims(&["iss", "sub", "exp"]);
        validation.set_issuer(&["Upstash"]);
        validation.sub = Some(url.to_string());
        validation.leeway = 0;
        // QStash leaves the audience empty. The URL in `sub` takes its place.
        validation.validate_aud = false;

        Ok(Self {
            current_key: DecodingKey::from_secret(current_key.as_bytes())?,
            next_key: DecodingKey::from_secret(next_key.as_bytes())?,
            validation,
        })
    }

    /// Checks a request. `body` must be the raw bytes, exactly as they arrived.
    pub fn verify(&self, signature: &str, body: &[u8]) -> Result<(), SignatureError> {
        // Checks the HMAC, `iss`, `sub` and `exp`. While you roll your signing
        // keys, QStash may already sign with the next one.
        let claims = decode::<Claims>(signature, &self.current_key, &self.validation)
            .or_else(|err| match err.kind() {
                ErrorKind::InvalidSignature => {
                    decode::<Claims>(signature, &self.next_key, &self.validation)
                }
                _ => Err(err),
            })
            .map_err(|err| SignatureError::Token(err.into_kind()))?
            .claims;

        // jsonwebtoken only accepts an `nbf` of zero or more, and the QStash dev
        // server sends a negative one, so it is checked here.
        if claims.nbf > get_current_timestamp() as i64 {
            return Err(SignatureError::NotValidYet);
        }

        let hash = BASE64_URL_SAFE_NO_PAD.encode(Sha256::digest(body));
        if claims.body.trim_end_matches('=') != hash {
            return Err(SignatureError::BodyMismatch);
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use jsonwebtoken::{EncodingKey, Header, encode};
    use serde_json::{Value, json};

    use super::*;

    // The local QStash dev server signs with these public keys. They protect nothing.
    const CURRENT_KEY: &str = "sig_7kYjw48mhY7kAjqNGcy6cr29RJ6r";
    const NEXT_KEY: &str = "sig_5ZB6DVzB1wjE8S6rZ7eenA8Pdnhs";

    const URL: &str = "http://localhost:7070/jobs/process";
    const BODY: &[u8] = br#"{"type":"welcome","email":"ada@example.com"}"#;

    /// A signature the dev server sent with BODY to URL. It has expired.
    const DEV_SERVER_SIGNATURE: &str = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiIiLCJib2R5IjoiekpTZWh5bmpKYW0wVVU1MHNpY204VEJRcGZtMjFrREFIV3BKRHpsbFVxQT0iLCJleHAiOjE3OTg0NTI2NzEsImlhdCI6MTc5ODQ1MjM3MSwiaXNzIjoiVXBzdGFzaCIsImp0aSI6Imp3dF81bTVwTXRna0VCRkdtblRhaFM5VkJ0RzZ3NHQ5IiwibmJmIjotNjIxMzU1OTY4MDAsInN1YiI6Imh0dHA6Ly9sb2NhbGhvc3Q6NzA3MC9qb2JzL3Byb2Nlc3MifQ.7mGfuWA6oNcJmhrmq8beCl9c2wLSzbiUmvN-v2RnG0w";

    fn receiver() -> Receiver {
        Receiver::new(CURRENT_KEY, NEXT_KEY, URL).unwrap()
    }

    fn now() -> i64 {
        get_current_timestamp() as i64
    }

    /// What QStash would sign for BODY, valid for five minutes.
    fn claims() -> Value {
        json!({
            "iss": "Upstash",
            "sub": URL,
            "aud": "",
            "iat": now(),
            "nbf": now(),
            "exp": now() + 300,
            "body": BASE64_URL_SAFE_NO_PAD.encode(Sha256::digest(BODY)),
        })
    }

    fn sign(key: &str, claims: &Value) -> String {
        let key = EncodingKey::from_secret(key.as_bytes()).unwrap();
        encode(&Header::new(Algorithm::HS256), claims, &key).unwrap()
    }

    /// Verifies a token signed with the current key after changing one claim.
    fn verify_with(claim: &str, value: Value) -> Result<(), SignatureError> {
        let mut claims = claims();
        claims[claim] = value;
        receiver().verify(&sign(CURRENT_KEY, &claims), BODY)
    }

    #[test]
    fn accepts_the_current_and_the_next_key() {
        let receiver = receiver();
        assert_eq!(receiver.verify(&sign(CURRENT_KEY, &claims()), BODY), Ok(()));
        assert_eq!(receiver.verify(&sign(NEXT_KEY, &claims()), BODY), Ok(()));
    }

    #[test]
    fn rejects_other_keys_and_malformed_tokens() {
        let receiver = receiver();
        assert_eq!(
            receiver.verify(&sign("sig_other", &claims()), BODY),
            Err(SignatureError::Token(ErrorKind::InvalidSignature))
        );
        assert!(receiver.verify("", BODY).is_err());
        assert!(receiver.verify("a.b.c", BODY).is_err());
    }

    #[test]
    fn rejects_a_tampered_body() {
        let signature = sign(CURRENT_KEY, &claims());
        assert_eq!(
            receiver().verify(
                &signature,
                br#"{"type":"welcome","email":"eve@example.com"}"#
            ),
            Err(SignatureError::BodyMismatch)
        );
    }

    #[test]
    fn rejects_wrong_claims() {
        assert_eq!(
            verify_with("iss", json!("someone")),
            Err(SignatureError::Token(ErrorKind::InvalidIssuer))
        );
        assert_eq!(
            verify_with("sub", json!("https://example.com/")),
            Err(SignatureError::Token(ErrorKind::InvalidSubject))
        );
        assert_eq!(
            verify_with("exp", json!(now() - 10)),
            Err(SignatureError::Token(ErrorKind::ExpiredSignature))
        );
        assert_eq!(
            verify_with("nbf", json!(now() + 60)),
            Err(SignatureError::NotValidYet)
        );
        assert!(verify_with("exp", Value::Null).is_err());
        assert!(verify_with("sub", Value::Null).is_err());
    }

    #[test]
    fn checks_a_signature_from_the_dev_server() {
        let mut receiver = receiver();
        assert_eq!(
            receiver.verify(DEV_SERVER_SIGNATURE, BODY),
            Err(SignatureError::Token(ErrorKind::ExpiredSignature))
        );

        // Only its age makes it fail: with enough leeway the same token passes,
        // and a tampered body still fails.
        receiver.validation.leeway = 1_000_000_000;
        assert_eq!(receiver.verify(DEV_SERVER_SIGNATURE, BODY), Ok(()));
        assert_eq!(
            receiver.verify(DEV_SERVER_SIGNATURE, b"{}"),
            Err(SignatureError::BodyMismatch)
        );
    }
}
