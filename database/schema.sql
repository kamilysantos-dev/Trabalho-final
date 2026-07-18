PRAGMA foreign_keys = ON;

CREATE TABLE clientes (
  id_cliente INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  cpf TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  telefone TEXT NOT NULL,
  objetivo TEXT NOT NULL
);

CREATE TABLE marmitas (
  id_marmita INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  preco NUMERIC NOT NULL,
  calorias_kcal NUMERIC,
  categoria TEXT
);

CREATE TABLE ingredientes (
  id_ingrediente INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  unidade_medida TEXT NOT NULL,
  custo_unitario NUMERIC NOT NULL
);

CREATE TABLE marmita_ingredientes (
  id_marmita INTEGER NOT NULL REFERENCES marmitas(id_marmita) ON DELETE CASCADE,
  id_ingrediente INTEGER NOT NULL REFERENCES ingredientes(id_ingrediente) ON DELETE CASCADE,
  quantidade NUMERIC NOT NULL,
  PRIMARY KEY (id_marmita, id_ingrediente)
);

CREATE TABLE pedidos (
  id_pedido INTEGER PRIMARY KEY,
  id_cliente INTEGER NOT NULL REFERENCES clientes(id_cliente),
  data_pedido TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'em preparo',
  valor_total NUMERIC NOT NULL
);

CREATE TABLE itens_pedido (
  id_item INTEGER PRIMARY KEY,
  id_pedido INTEGER NOT NULL REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
  id_marmita INTEGER NOT NULL REFERENCES marmitas(id_marmita),
  quantidade INTEGER NOT NULL,
  preco_unitario NUMERIC NOT NULL
);

CREATE TABLE pagamentos (
  id_pagamento INTEGER PRIMARY KEY,
  id_pedido INTEGER NOT NULL REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
  forma_pagamento TEXT NOT NULL,
  valor NUMERIC NOT NULL,
  status_pagamento TEXT NOT NULL DEFAULT 'pendente'
);

CREATE INDEX idx_pedidos_cliente ON pedidos(id_cliente);
CREATE INDEX idx_itens_pedido ON itens_pedido(id_pedido);
CREATE INDEX idx_pagamentos_pedido ON pagamentos(id_pedido);
