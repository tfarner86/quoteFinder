import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "x71wqc4m22j8e3ql.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "v52jmyrszyt483zw",
    password: "w6ejewgwlbi4h5sv",
    database: "psh9zaql9dug5k0y",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
// app.get('/', (req, res) => {
//    res.render('index')
// });

app.get('/searchByKeyword', async (req, res) => {
    let keyword = req.query.keyword;
    let sql = `SELECT authorId, firstName, lastName, quote
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE quote LIKE ?`;
    let sqlParams = [`%${keyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results",{"quotes":rows});
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;

    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", { quotes: rows });
});

app.get('/searchByCategory', async (req, res) => {
    let category = req.query.category;

    let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE category = ?`;

    const [rows] = await pool.query(sql, [category]);
    res.render("results", { quotes: rows });
});

app.get('/searchByLikes', async (req, res) => {
    let minLikes = req.query.minLikes;
    let maxLikes = req.query.maxLikes;

    let sql = `SELECT authorId, firstName, lastName, quote, likes
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE likes BETWEEN ? AND ?`;

    const [rows] = await pool.query(sql, [minLikes, maxLikes]);
    res.render("results", { quotes: rows });
});

app.get('/api/author/:id', async (req, res) => {
  let authorId = req.params.id;
  let sql = `SELECT *
            FROM q_authors
            WHERE authorId = ?`;           
  let [rows] = await pool.query(sql, [authorId]);
  res.send(rows)
});




app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest


app.get('/', async (req, res) => {
    let sqlAuthors = `SELECT authorId, firstName, lastName
                      FROM q_authors
                      ORDER BY lastName`;

    let sqlCategories = `SELECT DISTINCT category
                         FROM q_quotes
                         ORDER BY category`;

    const [authors] = await pool.query(sqlAuthors);
    const [categories] = await pool.query(sqlCategories);

    res.render("index", { authors, categories });
});

app.listen(3000, ()=>{
    console.log("Express server running")
})