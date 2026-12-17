const express = require('express');
const ejs = require('ejs');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();

app.use(express.urlencoded({ extended: true }));

const client = new MongoClient('mongodb://localhost:27017');
const db = client.db('todolist_app');
const tasks = db.collection('tasks');

app.get('/', async (req, res) => {
    const allTasks = await tasks.find().toArray();

    const html = ejs.render(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>To Do List</title>
        </head>
        <body>
            <h1>ToDo Lista</h1>
            <h2>Dodaj zadanie</h2>

            <form method="post" action="/new">
                <input type="text" name="title" placeholder="Tytuł" required><br>
                <textarea name="description" placeholder="Opis" required></textarea><br>
                <select name="status">
                    <option>do zrobienia</option>
                    <option>robione</option>
                    <option>zrobione</option>
                </select>

                <button type="submit">Dodaj</button>
            </form>

            <hr>

            <h2>Wszystkie zadania</h2>

            <% if (allTasks.length === 0) { %>
                <p>Brak zadan</p>
            <% } %>

            <% allTasks.forEach(task => { %>

                <form method="POST" action="/edit/<%= task._id %>">

                    <input type="text" name="title" value="<%= task.title %>" required><br>
                    <textarea name="description" required><%= task.description %></textarea><br>
                    <select name="status">
                        <option <%= task.status === 'do zrobienia' ? 'selected' : '' %>>do zrobienia</option>
                        <option <%= task.status === 'robione' ? 'selected' : '' %>>robione</option>
                        <option <%= task.status === 'zrobione' ? 'selected' : '' %>>zrobione</option>
                    </select>

                    <button type="submit">Zapisz zmiany</button>
                </form>

                <form method="POST" action="/delete/<%= task._id %>">
                    <button type="submit">Usuń</button>
                </form>

                <hr>
            <% }) %>
        </body>
        </html>
    `, { allTasks });

    res.send(html);
});

app.post('/new', async (req, res) => {
    const { title, description, status } = req.body;

    await tasks.insertOne({
        title: title,
        description: description,
        status: status
    });

    res.redirect('/');
});

app.post('/edit/:id', async (req, res) => {
    const id = req.params.id;
    const { title, description, status } = req.body;

    await tasks.updateOne({
        _id: new ObjectId(id) },
        {
            $set: {
                title: title,
                description: description,
                status: status
            }
    });

    res.redirect('/');
});

app.post('/delete/:id', async (req, res) => {
    const id = req.params.id;

    await tasks.deleteOne({_id: new ObjectId(id)});

    res.redirect('/');
});

async function start() {
    await client.connect();

    const PORT = 3000;

    console.log('Connected with MongoDB');

    app.listen(PORT, () => {
        console.log(`Server running on: http://localhost:${PORT}`);
    });
};

start().catch(console.error);