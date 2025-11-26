const express = require("express");
const app = express();
const port = process.env.PORT || 8001;
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

require("dotenv").config();

// middleware
app.use(cors());
app.use(express.json());



// Sample route
app.get('/', (req, res) => {
  res.send('Hello World! This is my Express server. port 8001');
});




const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.fqjmyg3.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const database = client.db("simpleYouStore");
    const productsCollection = database.collection("products");



  app.get('/products',  async (req, res) => {
      // console.log('query', req.query);
      const {limit = 0,skip=0 , sort='price',order='asc',search=""} = req.query;
      // console.log(limit,search);
      const query = search ? {title: {$regex: search, $options: 'i'}} : {};
      const sortOption = {}; //price = 1 or -1
      sortOption[sort || 'price'] = order === 'asc' ? 1 : -1;
      const count = await productsCollection.countDocuments(query);
        const result = await productsCollection.find(query).sort(sortOption).limit(parseInt(limit)).skip(parseInt(skip)).toArray();
        res.send({count,result});
    })


    app.get('/products/:id',  async (req, res) => {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await productsCollection.findOne(query);
        res.send(result);
    })
    app.get('/latest-products',  async (req, res) => {
        const result = await productsCollection.find().sort({ _id: -1 }).limit(6).toArray();
        res.send(result);
    })
    app.post('/products',  async (req, res) => {
        const newProduct = req.body;
        const result = await productsCollection.insertOne(newProduct);
        res.send(result);
    })
    app.delete('/products/:id',  async (req, res) => {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await productsCollection.deleteOne(query);
        res.send(result);
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);



// Start the server
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

