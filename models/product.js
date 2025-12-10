const mongoose = require('mongoose')

const url = process.env.MONGODB_URI
mongoose.set('strictQuery', false)

console.log('connecting to', url)

mongoose.connect(url)
  .then(() => {
    console.log('Connected to MongoDB (productos)')
  })
  .catch(error => {
    console.log('Error connecting to MongoDB:', error.message)
  })

const productSchema = new mongoose.Schema({
  name: String,
  brand: String,
  stock: Number,
  price: Number,
  imageUrl: String,
})

productSchema.set('toJSON', {
  transform: (document, obj) => {
    obj.id = document._id.toString()
    delete obj._id
    delete obj.__v
  }
})

module.exports = mongoose.model('Product', productSchema)
