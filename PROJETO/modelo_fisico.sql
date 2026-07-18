-- ============================================================
-- MODELO FÍSICO SIMPLIFICADO (7 tabelas)
-- Empresa de Marmitas Fitness
-- SGBD: PostgreSQL (adaptável para MySQL)
-- ============================================================

-- 1. CLIENTES
CREATE TABLE clientes (
    id_cliente    SERIAL PRIMARY KEY,
    nome          VARCHAR(150) NOT NULL,
    cpf           VARCHAR(14) UNIQUE NOT NULL,
    email         VARCHAR(150) UNIQUE NOT NULL,
    telefone      VARCHAR(20) NOT NULL
);

-- 2. MARMITAS
CREATE TABLE marmitas (
    id_marmita    SERIAL PRIMARY KEY,
    nome          VARCHAR(150) NOT NULL,
    preco         NUMERIC(8,2) NOT NULL,
    calorias_kcal NUMERIC(6,2),
    categoria     VARCHAR(50)   -- ex: Low Carb, Hipercalórico, Vegetariano
);

-- 3. INGREDIENTES
CREATE TABLE ingredientes (
    id_ingrediente SERIAL PRIMARY KEY,
    nome           VARCHAR(100) NOT NULL,
    unidade_medida VARCHAR(20) NOT NULL,   -- g, ml, unidade
    custo_unitario NUMERIC(8,2) NOT NULL
);

-- 4. MARMITA_INGREDIENTES (associativa N:N)
CREATE TABLE marmita_ingredientes (
    id_marmita     INT NOT NULL REFERENCES marmitas(id_marmita) ON DELETE CASCADE,
    id_ingrediente INT NOT NULL REFERENCES ingredientes(id_ingrediente) ON DELETE CASCADE,
    quantidade     NUMERIC(8,2) NOT NULL,
    PRIMARY KEY (id_marmita, id_ingrediente)
);

-- 5. PEDIDOS
CREATE TABLE pedidos (
    id_pedido    SERIAL PRIMARY KEY,
    id_cliente   INT NOT NULL REFERENCES clientes(id_cliente),
    data_pedido  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status       VARCHAR(30) DEFAULT 'em preparo',  -- em preparo, entregue, cancelado
    valor_total  NUMERIC(10,2) NOT NULL
);

-- 6. ITENS_PEDIDO (associativa N:N com atributos)
CREATE TABLE itens_pedido (
    id_item        SERIAL PRIMARY KEY,
    id_pedido      INT NOT NULL REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
    id_marmita     INT NOT NULL REFERENCES marmitas(id_marmita),
    quantidade     INT NOT NULL,
    preco_unitario NUMERIC(8,2) NOT NULL
);

-- 7. PAGAMENTOS
CREATE TABLE pagamentos (
    id_pagamento     SERIAL PRIMARY KEY,
    id_pedido        INT NOT NULL REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
    forma_pagamento  VARCHAR(30) NOT NULL,   -- pix, cartão, boleto
    valor            NUMERIC(10,2) NOT NULL,
    status_pagamento VARCHAR(20) DEFAULT 'pendente'  -- pendente, aprovado, recusado
);

-- Índices recomendados
CREATE INDEX idx_pedidos_cliente ON pedidos(id_cliente);
CREATE INDEX idx_itens_pedido ON itens_pedido(id_pedido);
CREATE INDEX idx_pagamentos_pedido ON pagamentos(id_pedido);

-- FIM DO SCRIP