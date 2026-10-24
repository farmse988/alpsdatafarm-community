ENV=./backend/.env
FRONTEND_ENV=./frontend/.env
COMPOSE=docker-compose --env-file $(ENV) --env-file $(FRONTEND_ENV)

up:
	$(COMPOSE) up -d

build:
	$(COMPOSE) up --build -d

rebuild:
	$(COMPOSE) build --no-cache
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

migrate:
	$(COMPOSE) exec backend python manage.py migrate

superuser:
	$(COMPOSE) exec backend python manage.py createsuperuser

restart:
	$(COMPOSE) restart

test:
	$(COMPOSE) exec backend pytest -q

coverage:
	$(COMPOSE) exec backend coverage run -m pytest -q
	$(COMPOSE) exec backend coverage report -m
	$(COMPOSE) exec backend coverage xml

ps:
	$(COMPOSE) ps

shell:
	$(COMPOSE) exec backend python manage.py shell