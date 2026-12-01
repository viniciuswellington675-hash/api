
const express = require('express');
const api = express();
const { MongoClient, ObjectId } = require('mongodb');
const dotenv = require('dotenv');

dotenv.config();

const url = process.env.DATABASE_URL;
const client = new MongoClient(url);

let collection;

api.set('view engine', 'ejs');
api.use(express.urlencoded({ extended: true }));

// Página de cadastro
api.get('/index', (req, res) => {
    res.render('index2.ejs');
});

// Cadastrar
api.post('/show', async (req, res) => {
    try {
        console.log('DADOS RECEBIDOS:', req.body);

        const novoRegistro = {
            nome: req.body.nome,
            email: req.body.email,
            senha: req.body.senha,
            dataNascimento: req.body.dataNascimento
        };

        console.log('REGISTRO:', novoRegistro);

        if (!novoRegistro.senha || !novoRegistro.dataNascimento) {
            return res.status(400).send(
                'Erro: senha ou data de nascimento não foram recebidas. Confira o formulário.'
            );
        }

        await collection.insertOne(novoRegistro);

        console.log('Cadastro realizado com sucesso!');

        res.redirect('/show');

    } catch (erro) {
        console.error('Erro ao cadastrar:', erro);
        res.status(500).send('Erro ao cadastrar');
    }
});

// Mostrar registros
api.get('/show', async (req, res) => {
    try {
        const crud = await collection.find().toArray();
        res.render('show2.ejs', { crud });

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao listar');
    }
});

// Abrir edição
api.get('/edit/:id', async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).send('ID inválido');
        }

        const registro = await collection.findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!registro) {
            return res.status(404).send('Registro não encontrado');
        }

        console.log('REGISTRO ENCONTRADO:', registro);

        res.render('edit2.ejs', {
            crud: [registro]
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao abrir edição');
    }
});

// Atualizar
api.post('/edit/:id', async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).send('ID inválido');
        }

        console.log('DADOS DA EDIÇÃO:', req.body);

        await collection.updateOne(
            { _id: new ObjectId(req.params.id) },
            {
                $set: {
                    nome: req.body.nome,
                    email: req.body.email,
                    senha: req.body.senha,
                    dataNascimento: req.body.dataNascimento
                }
            }
        );

        res.redirect('/show');

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao editar');
    }
});

// Excluir
api.get('/delete/:id', async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).send('ID inválido');
        }

        await collection.deleteOne({
            _id: new ObjectId(req.params.id)
        });

        res.redirect('/show');

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao excluir');
    }
});

// Conectar ao banco
async function iniciar() {
    await client.connect();

    const db = client.db('aluno');
    collection = db.collection('crud');

    console.log('Conectado ao MongoDB!');

    api.listen(3000, () => {
        console.log('Servidor rodando na porta 3000');
    });
}

iniciar().catch(console.error);
