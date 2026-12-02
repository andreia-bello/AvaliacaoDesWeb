async function criar() { // O await só funciona dentro de uma função marcada como async
    const id = document.getElementById('id').value
    const produto = document.getElementById('produto').value
    const movimentacao = document.getElementById('movimentacao').value
    const quantidade = document.getElementById('quantidade').value
    const responsavel = document.getElementById('responsavel').value

    if (!id || !produto || !movimentacao || !quantidade || !responsavel) {
        document.getElementById('resultado').innerText = 'Preencha todos os campos antes de criar'
        return
    }

    try {
        //Realizar a requisição para o back
        const response = await fetch('http://localhost:3000/api/v1/produto', {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ id, produto, movimentacao, quantidade, responsavel })
        })

        const data = await response.json() // Converte a resposta em objeto

        console.log(data)
        const resultado = document.getElementById('resultado')
        resultado.innerText = data.message

        if (response.ok) await buscartodos()
    } catch (error) {
        document.getElementById('resultado').innerText = 'Não foi possível criar o produto'
        console.error(error)
    }
}

async function buscartodos() {
    const response = await fetch('http://localhost:3000/api/v1/produtos')
    const data = await response.json()

    const listaSaldos = document.getElementById("listaSaldos")
    listaSaldos.innerHTML = ""
    data.produtos.forEach(produto => {
        const li = document.createElement("li")
        const entradas = Number(produto.entradas) || 0
        const saidas = Number(produto.saidas) || 0
        li.innerText = `${produto.produto} | Entradas: ${entradas} | Saídas: ${saidas} | Saldo atual: ${entradas - saidas}`
        listaSaldos.appendChild(li)
    })

    const lista = document.getElementById("listaProdutos")
    lista.innerHTML = ""

    data.produtos.forEach(produto => {
        const li = document.createElement("li")
        li.innerText = `ID: ${produto.id} | Produto: ${produto.produto} | Quantidade: ${produto.quantidade} | Responsável: ${produto.responsavel}`
        lista.appendChild(li)
    }
    );

    console.log(data)
}

async function alterar() {
    const id = document.getElementById('id').value
    const produto = document.getElementById('produto').value
    const movimentacao = document.getElementById('movimentacao').value
    const quantidade = document.getElementById('quantidade').value
    const responsavel = document.getElementById('responsavel').value

    if (!id || !produto || !movimentacao || !quantidade || !responsavel) {
        document.getElementById('resultado').innerText = 'Preencha todos os campos antes de alterar'
        return
    }

    try {
        const response = await fetch(`http://localhost:3000/api/v1/produto/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, produto, movimentacao, quantidade, responsavel })
        })

        const data = await response.json()

        document.getElementById('resultado').innerText = data.message

        if (!response.ok) return
        await buscartodos()
    } catch (error) {
        document.getElementById('resultado').innerText = 'Não foi possível alterar o produto'
        console.error(error)
    }
}

async function deletar() {
    const id = Number(document.getElementById('id').value)

    const response = await fetch(`http://localhost:3000/api/v1/produto/${id}`, {
        method: "DELETE"
    })

    const data = await response.json()

    const resultado = document.getElementById('resultado')
    resultado.innerText = data.message

    buscartodos()
}