.PHONY: help install build dev start test lint type-check mock-run docker-build docker-run clean

help:
	@echo "LangChain Agents Service - Available Commands"
	@echo "=============================================="
	@echo ""
	@echo "Setup:"
	@echo "  make install       - Install dependencies"
	@echo "  make build         - Build TypeScript"
	@echo ""
	@echo "Development:"
	@echo "  make dev           - Run development server with hot reload"
	@echo "  make start         - Run production build"
	@echo ""
	@echo "Testing:"
	@echo "  make test          - Run all tests"
	@echo "  make test-watch    - Run tests in watch mode"
	@echo "  make mock-run      - Run mock agent collaboration demo"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint          - Run ESLint"
	@echo "  make type-check    - Run TypeScript compiler check"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-build  - Build Docker image"
	@echo "  make docker-run    - Run Docker container"
	@echo ""
	@echo "Maintenance:"
	@echo "  make clean         - Remove build artifacts"
	@echo "  make clean-all     - Remove everything except source"

install:
	npm install

build:
	npm run build

dev:
	npm run dev

start: build
	npm start

test:
	npm test

test-watch:
	npm test -- --watch

mock-run: build
	npm run test:mock

lint:
	npm run lint

type-check:
	npm run type-check

docker-build:
	docker build -t agent-service:latest .

docker-run: docker-build
	docker-compose up

docker-stop:
	docker-compose down

clean:
	rm -rf dist
	rm -rf coverage
	rm -rf node_modules/.cache

clean-all: clean
	rm -rf node_modules

setup: install build type-check test
	@echo "✅ Setup complete!"
