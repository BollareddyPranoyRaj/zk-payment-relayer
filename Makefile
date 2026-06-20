.PHONY: install compile test deploy setup relay verify pipeline docker-up docker-down clean help

## Install npm dependencies
install:
	npm install

## Compile Solidity contracts
compile:
	npx hardhat compile

## Run all tests
test:
	npx hardhat test

## Deploy contracts (requires .env)
deploy:
	node scripts/deploy.js

## Fund user accounts with ETH deposits (requires .env)
setup:
	node scripts/setup.js

## Run the off-chain relay (requires .env)
relay:
	node scripts/relay.js

## Verify on-chain state (requires .env)
verify:
	node scripts/verify.js

## Run full pipeline: deploy → setup → relay → verify
pipeline: deploy setup relay verify

## Start the Docker-based pipeline
docker-up:
	docker-compose up --build --abort-on-container-exit verify

## Stop and remove Docker containers and volumes
docker-down:
	docker-compose down -v

## Remove generated artifacts, logs, and deployments
clean:
	rm -rf artifacts cache dist logs deployments

## Show this help
help:
	@grep -E '^## ' Makefile | sed 's/## //'
