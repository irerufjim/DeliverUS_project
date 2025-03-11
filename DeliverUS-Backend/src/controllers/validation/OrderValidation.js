import { Order, Product, Restaurant } from '../../models/models.js'
import { check } from 'express-validator'

// we have most of our errors in routes and validations
const checkRestaurantExists = async (restaurantId) => {
  try {
    const restaurant = await Restaurant.findByPk(restaurantId)
    if (restaurant) {
      Promise.resolve()
    } else {
      Promise.reject(new Error(`The restaurant with id ${restaurantId} does not exist.`))
    }
  } catch (err) {
    return Promise.reject(err)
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

    if (product.availability === 0) {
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

const productsSameRestaurantUpdate = async (products, { req }) => {
  // return Promise.resolve()

  try {
    const order = await Order.findByPk(req.params.orderId, {
      include: [
        {
          model: Restaurant,
          as: 'restaurant'
        }
      ]
    })

    if (!order.restaurant) {
      return Promise.reject(new Error('Restaurant does not exist'))
    }

    return await productsSameRestaurant(products, {
      req: {
        body: {
          restaurantId: order.restaurantId
        }
      }
    })
  } catch (err) {
    return Promise.reject(err)
  }
}

// TODO: Include validation rules for create that should:
// 1. Check that restaurantId is present in the body and corresponds to an existing restaurant
// 2. Check that products is a non-empty array composed of objects with productId and quantity greater than 0
// 3. Check that products are available
// 4. Check that all the products belong to the same restaurant
const create = [
  check('address').exists().isString().isLength({ min: 1, max: 255 }).trim(),
  check('restaurantId').exists().isInt({ min: 1 }).toInt(),
  check('restaurantId').custom(checkRestaurantExists),
  check('products').exists().notEmpty(),
  check('products').exists().custom(productsNotZero),
  check('products').exists().custom(productsAvailable),
  check('products').exists().custom(productsSameRestaurant)

]
// TODO: Include validation rules for update that should:
// 1. Check that restaurantId is NOT present in the body.
// 2. Check that products is a non-empty array composed of objects with productId and quantity greater than 0
// 3. Check that products are available
// 4. Check that all the products belong to the same restaurant of the originally saved order that is being edited.
// 5. Check that the order is in the 'pending' state.
const checkPendingState = async (value, { req }) => {
  const order = await Order.findByPk(req.body.orderId)
  if (order.status !== 'pending') {
    return Promise.reject(new Error(`The order status is ${order.status}`))
  } else {
    return Promise.resolve()
  }
}

const update = [
  check('restaurantId').not().exists(),
  check('products').exists().notEmpty().custom(productsNotZero),
  check('products').exists().custom(productsAvailable),
  check('products').exists().custom(productsSameRestaurantUpdate),
  check('state').optional({ nullable: true, checkFalsy: true }).custom(checkPendingState)
]

export { create, update }
