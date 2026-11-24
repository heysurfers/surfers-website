.PHONY: install dev build start lint typecheck check clean

install: ## Install dependencies for every site
	npm install

dev: ## Run the website locally on http://localhost:3000
	npm run dev

build: ## Production build of the website
	npm run build

start: ## Serve the production build
	npm run start

lint: ## Lint every site
	npm run lint

typecheck: ## Type-check every site
	npm run typecheck

check: lint typecheck build ## Everything CI should run

clean: ## Remove build output
	rm -rf website/.next website/out
