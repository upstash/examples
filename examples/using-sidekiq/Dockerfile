FROM ruby:3.4-slim

RUN apt-get update && apt-get install -y --no-install-recommends build-essential libyaml-dev \
  && rm -rf /var/lib/apt/lists/*

ENV APP_ENV=production
WORKDIR /app

COPY Gemfile ./
RUN bundle install

COPY . ./

CMD ["bundle", "exec", "rackup", "-o", "0.0.0.0", "-p", "8080"]
