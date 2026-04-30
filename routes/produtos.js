const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'produtos.json');

// --- Funções Auxiliares ---
function lerProdutos() {
  const conteudo = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(conteudo);
}

function salvarProdutos(produtos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(produtos, null, 2), 'utf-8');
}

function gerarId(produtos) {
  if (produtos.length === 0) return 1;
  const maiorId = Math.max(...produtos.map(p => p.id));
  return maiorId + 1;
}

// --- Rotas ---

// LISTAR TODOS
router.get('/', (req, res) => {
  try {
    const produtos = lerProdutos();
    res.json(produtos);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao ler os dados.' });
  }
});

// BUSCAR POR ID
router.get('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const produtos = lerProdutos();
    const produto = produtos.find(p => p.id === id);

    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado.' });
    res.json(produto);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar produto.' });
  }
});

// CADASTRAR
router.post('/', (req, res) => {
  try {
    const { nome, descricao, preco, quantidade, categoria } = req.body;

    if (!nome || typeof preco !== 'number' || preco <= 0) {
      return res.status(400).json({ erro: 'Nome e Preço válido são obrigatórios.' });
    }

    const produtos = lerProdutos();
    const novo = {
      id: gerarId(produtos),
      nome: nome.trim(),
      descricao: descricao || '',
      preco,
      quantidade: quantidade || 0,
      categoria: categoria || ''
    };

    produtos.push(novo);
    salvarProdutos(produtos);
    res.status(201).json(novo);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao cadastrar produto.' });
  }
});

// ATUALIZAR
router.put('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.id === id);

    if (index === -1) return res.status(404).json({ erro: 'Produto não encontrado.' });

    const { nome, descricao, preco, quantidade, categoria } = req.body;

    // Atualiza apenas o que foi enviado
    produtos[index] = {
      ...produtos[index],
      nome: nome || produtos[index].nome,
      descricao: descricao || produtos[index].descricao,
      preco: preco || produtos[index].preco,
      quantidade: quantidade !== undefined ? quantidade : produtos[index].quantidade,
      categoria: categoria || produtos[index].categoria
    };

    salvarProdutos(produtos);
    res.json(produtos[index]);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar produto.' });
  }
});

// DELETAR
router.delete('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.id === id);

    if (index === -1) return res.status(404).json({ erro: 'Produto não encontrado.' });

    const removido = produtos.splice(index, 1);
    salvarProdutos(produtos);
    res.json({ mensagem: `Produto "${removido[0].nome}" removido.` });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao remover produto.' });
  }
});

module.exports = router;
