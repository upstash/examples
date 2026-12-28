// Stands in for any site that reads the stored preferences of a user
export default function Showcase({ userSettings }) {
  const theme = userSettings?.themePreference === "dark" ? "dark" : "light";

  return (
    <div className={`card sample ${theme}`}>
      <h2>Hi, {userSettings?.greetingMessage || "Anonymous Person"}!</h2>
      {userSettings ? (
        <ul>
          {Object.entries(userSettings).map(([key, value]) => (
            <li key={key} className="address">
              {key}: {value}
            </li>
          ))}
        </ul>
      ) : (
        <p>No preferences stored yet.</p>
      )}
    </div>
  );
}
