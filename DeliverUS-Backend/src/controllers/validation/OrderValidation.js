import { Product, Restaurant } from '../../models/models.js'
import { check } from 'express-validator'

// we have most of our errors in routes and validations
const checkRestaurantExists = async (value, { req }) => {
  try {
    const restaurant = await Restaurant.findByPk(req.body.restaurantId)
    if (restaurant) {
      Promise.resolve()
    } else {
      Promise.reject(new Error(`The restaurant with id ${req.body.restaurantId} does not exist.`))
    }
  } catch (err) {
    return Promise.reject(new Error(err))
  }
}

const productsNotZero = async (products) => {
  for (const { productId, quantity } of products) {
    if (quantity < 1) {
      return Promise.reject(new Error(`The quantity is ${quantity} and it must be greater than 0`))
    }

    if (productId < 1) {
      return Promise.reject(new Error(`The productId is ${productId} and it must be greater than 0`))
    }
  }

  return Promise.resolve()
}

const productsAvailable = async (products) => {
  for (const { productId } of products) {
    const product = await Product.findByPk(productId)

    if (!product.availability) {
      return Promise.reject(new Error(`Product ${productId} is not available`))
    }
  }

  return Promise.resolve()
}

const productsSameRestaurant = async (products, { req }) => {
  const restaurantId = req.body.restaurantId

  for (const { productId } of products) {
    const product = await Product.findByPk(productId)

    if (!(product.restaurantId === restaurantId)) {
      return Promise.reject(new Error(`Product ${productId} does not belong to restaurant ${restaurantId}`))
    }
  }

  return Promise.resolve()
}

// TODO: Include validation rules for create that should:
// 1. Check that restaurantId is present in the body and corresponds to an existing restaurant
// 2. Check that products is a non-empty array composed of objects with productId and quantity greater than 0
// 3. Check that products are available
// 4. Check that all the products belong to the same restaurant
const create = [
  check('address').exists().isString().isLength({ min: 1, max: 255 }).trim(),
  check('restaurantId').exists().isInt({ min: 1 }).toInt(),
  check('products').exists().notEmpty(),
  check('products[*].quantity').exists().custom((_, { req }) => {
    return productsNotZero(req.body.products)
  }),
  check('products').exists().custom(productsAvailable),
  check('products').exists().custom(productsSameRestaurant)

]

// const checkState = async (value, { req }) => {
//   const order = await Order.findByPk(req.params.orderId)
//   if (order.status !== 'pending') {
//     return Promise.reject(new Error(`The order status is ${order.status}`))
//   } else {
//     return Promise.resolve()
//   }
// }

const productsSameRestaurantOriginalOrder = async (products, { req }) => {
  const first = await Product.findByPk(products[0].productId)

  for (const { productId } of products) {
    const product = await Product.findByPk(productId)

    if (!(product.restaurantId === first.restaurantId)) {
      return Promise.reject(new Error(`Product ${productId} does not belong to restaurant ${first.restaurantId}`))
    }
  }
  return Promise.resolve()
}

// TODO: Include validation rules for update that should:
// 1. Check that restaurantId is NOT present in the body.
// 2. Check that products is a non-empty array composed of objects with productId and quantity greater than 0
// 3. Check that products are available
// 4. Check that all the products belong to the same restaurant of the originally saved order that is being edited.
// 5. Check that the order is in the 'pending' state.
const update = [
  check('address').exists().isString().isLength({ min: 1, max: 255 }).trim(),
  check('restaurantId').not().exists(),
  check('products[*].quantity').exists().custom((_, { req }) => {
    return productsNotZero(req.body.products)
  }),
  check('products').exists().custom(productsAvailable),
  check('products').exists().custom(productsSameRestaurantOriginalOrder)
  // check('state').exists().custom(checkState)
]

export { create, update }
