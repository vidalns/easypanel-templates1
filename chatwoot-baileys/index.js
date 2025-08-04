// ========= INÍCIO: CÓDIGO PARA COLAR NO GITHUB =========
module.exports = {
  name: 'Chatwoot com Baileys',
  description: 'Implantação completa do Chatwoot com a integração da API Baileys para WhatsApp.',
  services: {
    // Serviço Rails (Aplicação Principal)
    rails: {
      image: 'ghcr.io/fazer-ai/chatwoot:latest',
      restart: 'always',
      dependsOn: ['postgres', 'redis'],
      command: "sh -c 'bundle exec rails db:chatwoot_prepare && bundle exec rails s -p 3000 -b 0.0.0.0'",
      // A seção 'ports' foi removida para ser gerenciada pelo EasyPanel
      volumes: [{
        type: 'volume',
        source: 'storage',
        target: '/app/storage',
      }],
      environment: {
        NODE_ENV: 'production',
        RAILS_ENV: 'production',
        INSTALLATION_ENV: 'docker',
        FRONTEND_URL: `\${{ secrets.FRONTEND_URL }}`,
        SECRET_KEY_BASE: `\${{ secrets.SECRET_KEY_BASE }}`,
        POSTGRES_HOST: 'postgres',
        POSTGRES_DB: 'chatwoot_production',
        POSTGRES_USER: 'postgres',
        POSTGRES_PASSWORD: `\${{ secrets.POSTGRES_PASSWORD }}`,
        REDIS_URL: `redis://redis:6379`,
        REDIS_PASSWORD: `\${{ secrets.REDIS_PASSWORD }}`,
        FORCE_SSL: 'true',
        ENABLE_ACCOUNT_SIGNUP: 'true',
        BAILEYS_PROVIDER_DEFAULT_CLIENT_NAME: 'Chatwoot',
        BAILEYS_PROVIDER_DEFAULT_URL: `http://baileys-api:3025`,
        BAILEYS_PROVIDER_DEFAULT_API_KEY: `\${{ secrets.BAILEYS_API_KEY }}`,
        BAILEYS_PROVIDER_USE_INTERNAL_HOST_URL: 'true',
      },
    },
    // Serviço Sidekiq (Tarefas em Segundo Plano)
    sidekiq: {
      image: 'ghcr.io/fazer-ai/chatwoot:latest',
      restart: 'always',
      dependsOn: ['postgres', 'redis'],
      command: "bundle exec sidekiq -C config/sidekiq.yml",
      volumes: [{
        type: 'volume',
        source: 'storage',
        target: '/app/storage',
      }],
      environment: {
        NODE_ENV: 'production',
        RAILS_ENV: 'production',
        INSTALLATION_ENV: 'docker',
        FRONTEND_URL: `\${{ secrets.FRONTEND_URL }}`,
        SECRET_KEY_BASE: `\${{ secrets.SECRET_KEY_BASE }}`,
        POSTGRES_HOST: 'postgres',
        POSTGRES_DB: 'chatwoot_production',
        POSTGRES_USER: 'postgres',
        POSTGRES_PASSWORD: `\${{ secrets.POSTGRES_PASSWORD }}`,
        REDIS_URL: `redis://redis:6379`,
        REDIS_PASSWORD: `\${{ secrets.REDIS_PASSWORD }}`,
        FORCE_SSL: 'true',
        ENABLE_ACCOUNT_SIGNUP: 'true',
        BAILEYS_PROVIDER_DEFAULT_CLIENT_NAME: 'Chatwoot',
        BAILEYS_PROVIDER_DEFAULT_URL: `http://baileys-api:3025`,
        BAILEYS_PROVIDER_DEFAULT_API_KEY: `\${{ secrets.BAILEYS_API_KEY }}`,
        BAILEYS_PROVIDER_USE_INTERNAL_HOST_URL: 'true',
      },
    },
    // Serviço Baileys API (WhatsApp)
    'baileys-api': {
      image: 'ghcr.io/fazer-ai/baileys-api:latest',
      restart: 'always',
      dependsOn: ['redis'],
      command: `sh -c 'bun manage-api-keys create user \${{ secrets.BAILEYS_API_KEY }} && bun start'`,
      volumes: [{
        type: 'volume',
        source: 'storage',
        target: '/app/storage',
      }],
      environment: {
        NODE_ENV: 'production',
        REDIS_URL: `redis://redis:6379`,
        REDIS_PASSWORD: `\${{ secrets.REDIS_PASSWORD }}`,
        LOG_LEVEL: 'info',
        BAILEYS_LOG_LEVEL: 'error',
        BAILEYS_PROVIDER_DEFAULT_API_KEY: `\${{ secrets.BAILEYS_API_KEY }}`,
      },
    },
    // Serviço Postgres (Banco de Dados)
    postgres: {
      image: 'pgvector/pgvector:pg16',
      restart: 'always',
      volumes: [{
        type: 'volume',
        source: 'postgres',
        target: '/var/lib/postgresql/data',
      }],
      environment: {
        POSTGRES_DB: 'chatwoot_production',
        POSTGRES_USER: 'postgres',
        POSTGRES_PASSWORD: `\${{ secrets.POSTGRES_PASSWORD }}`,
      },
    },
    // Serviço Redis (Cache)
    redis: {
      image: 'redis:alpine',
      restart: 'always',
      command: `sh -c 'redis-server --requirepass "\${{ secrets.REDIS_PASSWORD }}"'`,
      volumes: [{
        type: 'volume',
        source: 'redis',
        target: '/data',
      }],
    },
  },
  // Definição das variáveis que o EasyPanel irá pedir
  questions: [{
    id: 'secrets.FRONTEND_URL',
    type: 'string',
    label: 'Domínio da Aplicação (URL do Frontend)',
    defaultValue: 'https://chatwoot.centraldodrop.com.br',
  }, {
    id: 'secrets.POSTGRES_PASSWORD',
    type: 'password',
    label: 'Senha do Banco de Dados',
    defaultValue: 'P@ssw0rdPostgres!23',
  }, {
    id: 'secrets.REDIS_PASSWORD',
    type: 'password',
    label: 'Senha do Redis',
    defaultValue: 'P@ssw0rdRedis!23',
  }, {
    id: 'secrets.SECRET_KEY_BASE',
    type: 'password',
    label: 'Chave Secreta do Rails (Secret Key Base)',
    defaultValue: 'c0mp1et3lyS3cur3AndR@nd0mK3yF0rRail5!',
  }, {
    id: 'secrets.BAILEYS_API_KEY',
    type: 'password',
    label: 'Chave da API Baileys (API Key)',
    defaultValue: 'c0mp1et3lyS3cur3AndR@nd0mK3yF0rBaileys!',
  }, ],
};
// ========= FIM: CÓDIGO PARA COLAR NO GITHUB =========
