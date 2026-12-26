.PHONY: install dev build start lint typecheck check clean cats app-window art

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

app-window: ## Copy the app's window into the page: make app-window MAC=<path to the Surfers repo, with its app/ built>
	@test -n "$(MAC)" || (echo "Usage: make app-window MAC=<path to the Surfers repo>" && exit 1)
	dir="$$(cd "$(MAC)" && pwd)" && cd website && node scripts/app/capture.mjs "$$dir/app"

art: ## Paint the sky and the sea again into website/public/art, and the share card's pictures
	cd website && node --no-warnings scripts/art/paint.mjs

cats: ## Copy the surfer cats and icons from the Mac app: make cats MAC=<path to the Mac repo>
	@test -n "$(MAC)" || (echo "Usage: make cats MAC=<path to the Mac repo>" && exit 1)
	dir="$$(cd "$(MAC)" && pwd)" && cd website && node scripts/cats.mjs "$$dir/app"

clean: ## Remove build output
	rm -rf website/.next website/out
