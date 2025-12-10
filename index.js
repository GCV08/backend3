require("dotenv").config();
const express = require("express");
const app = express();
app.use(express.json());

const morgan = require("morgan");
const cors = require("cors");
app.use(cors());
app.use(express.static("dist"));

// === MORGAN LOGS ===
morgan.token("body", (req) => JSON.stringify(req.body));
app.use(morgan(":method :url :status :res[content-length] - :response-time ms :body"));

// === IMPORTAR MODELO MONGOOSE ===
const Product = require("./models/product");

// === LOGGER ===
const requestLogger = (request, response, next) => {
  console.log("Method:", request.method);
  console.log("Path:", request.path);
  console.log("Body:", request.body);
  console.log("----------------------");
  next();
};

app.use(requestLogger);

// ==================== API =====================

// Obtener todos
app.get("/api/products", (request, response) => {
  Product.find({})
    .then(products => response.json(products))
});

// Obtener por ID
app.get("/api/products/:id", (request, response, next) => {
  Product.findById(request.params.id)
    .then(product => {
      if (product) response.json(product)
      else response.status(404).end()
    })
    .catch(error => next(error))
});

// Eliminar por ID
app.delete("/api/products/:id", (request, response, next) => {
  Product.findByIdAndDelete(request.params.id)
    .then(() => response.status(204).end())
    .catch(error => next(error));
});

// Agregar 
app.post("/api/products", (request, response, next) => {
  const body = request.body;

  if (!body.name || !body.brand || !body.price) {
    return response.status(400).json({ error: "name, price or brand missing" });
  }

  const product = new Product({
    name: body.name,
    brand: body.brand,
    stock: body.stock,
    price: body.price,
    imageUrl: body.imageUrl,
  });

  product
    .save()
    .then(saved => response.json(saved))
    .catch(error => next(error));
});

// Actualizar 
app.put("/api/products/:id", (request, response, next) => {
  const { name, brand, stock, price, imageUrl } = request.body;

  Product.findByIdAndUpdate(
    request.params.id,
    { name, brand, stock, price, imageUrl},
    { new: true }
  )
    .then(updated => response.json(updated))
    .catch(error => next(error));
});

// Ruta para servir el frontend
app.get("/", (request, response) => {
  response.sendFile(__dirname + "/dist/index.html");
});

// Ruta desconocida
const badPath = (request, response) => {
  response.status(404).send({ error: "Ruta desconocida" });
};
app.use(badPath);

// === Manejador de errores ===
const errorHandler = (error, request, response, next) => {
  console.log("Error:", error.message);

  if (error.name === "CastError") {
    return response.status(400).json({ error: "id mal formado" });
  }

  next(error);
};
app.use(errorHandler);

// === INICIAR SERVIDOR ===
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});
