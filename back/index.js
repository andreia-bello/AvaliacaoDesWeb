import express from 'express';
import db from './repository/index.js';
import cors from 'cors'

const app = express()

app.use(cors())
app.use(express.json())

//C
app.post("/api/v1/produto", (req, res) => {
    const { produto, movimentacao, responsavel } = req.body
    const id = Number(req.body.id)
    const quantidade = Number(req.body.quantidade)

    if (!id || !produto || !responsavel ||
        !['entrada', 'saida'].includes(movimentacao) ||
        !Number.isFinite(quantidade) || quantidade <= 0) {
        res.status(400).send({ message: "Falta de informação ou quantidade inválida" })
        return
    }

    const registro = db.find(item => item.produto === produto)

    if (registro) {
        if (movimentacao === 'saida' && quantidade > registro.quantidade) {
            res.status(400).send({
                message: `Saldo insuficiente. Quantidade disponível: ${registro.quantidade}`
            })
            return
        }

        if (movimentacao === 'entrada') {
            registro.entradas += quantidade
        } else {
            registro.saidas += quantidade
        }

        registro.quantidade = registro.entradas - registro.saidas
        registro.movimentacao = movimentacao
        registro.ultimaQuantidade = quantidade
        registro.responsavel = responsavel
    } else {
        if (movimentacao === 'saida') {
            res.status(400).send({
                message: "Saldo insuficiente."
            })
            return
        }

        db.push({
            id,
            produto,
            quantidade,
            entradas: quantidade,
            saidas: 0,
            movimentacao,
            ultimaQuantidade: quantidade,
            responsavel
        })
    }

    res.send({ message: "produto criado com sucesso!" })
})

app.get("/api/v1/produtos", (req, res) => {
    res.json({produtos: db})
 })

//R
app.get("/api/v1/produto/:id", (req, res) => {
    const id = Number(req.params.id)

    const produto = db.find(p => p.id === id)

    if(!produto) {
        res.status(404).send({message: "Produto não encontrado!"})
        return
    }
    res.send({message: "Produto encontrado com sucesso", produto})
 })
//U
app.put("/api/v1/produto/:id", (req, res) => {
    const id = Number(req.params.id)
    const { produto, movimentacao, quantidade, responsavel } = req.body

    const quantidadeNova = Number(quantidade)
    if (!produto || !['entrada', 'saida'].includes(movimentacao) ||
        !Number.isFinite(quantidadeNova) || quantidadeNova <= 0 || !responsavel) {
        res.status(400).send({ message: "Envie as informações completas" })
        return
    }

    const pd = db.find(it => it.id === id)

    if (!pd) {
        res.status(404).send({ message: "Produto não encontrado!" })
        return
    }

    let entradas = pd.entradas
    let saidas = pd.saidas

    if (pd.movimentacao === 'entrada') {
        entradas -= pd.ultimaQuantidade
    } else {
        saidas -= pd.ultimaQuantidade
    }

    const quantidadeAtual = entradas - saidas

    if (movimentacao === 'saida' && quantidadeNova > quantidadeAtual) {
        res.status(400).send({
            message: `Saldo insuficiente. Quantidade disponível: ${quantidadeAtual}`
        })
        return
    }

    if (movimentacao === 'entrada') {
        entradas += quantidadeNova
    } else {
        saidas += quantidadeNova
    }

    pd.entradas = entradas
    pd.saidas = saidas
    pd.quantidade = pd.entradas - pd.saidas
    pd.produto = produto
    pd.movimentacao = movimentacao
    pd.ultimaQuantidade = quantidadeNova
    pd.responsavel = responsavel
    res.send({ message: "Produto alterado com sucesso" })
})
//D
app.delete("/api/v1/produto/:id", (req, res) => {
    const id = Number(req.params.id)

    const index = db.findIndex(it => it.id === id)

    if(index === -1) {
        res.status(404).send({message: "Produto não encontrado"})
        return
    }

    db.splice(index, 1)

    res.send({message: "Produto deletado com sucesso!"})

 })
 
app.listen(3000, () => {
    console.log(`Servidor rodando em http://localhost:${3000}`);
});


// res.send() → envia resposta com status padrão 200,
// res.status(404).send() → envia resposta com status 404
// p.id e it.id → não têm diferença; são apenas nomes diferentes para o mesmo elemento percorrido pelo find().

