// TODO: Include validation rules for create that should:
// 1. Check that restaurantId is present in the body and corresponds to an existing restaurant
// 2. Check that products is a non-empty array composed of objects with productId and quantity greater than 0
// 3. Check that products are available
// 4. Check that all the products belong to the same restaurant

import { Order } from "#root/src/models/models.js"

const restaurantExists = async (restaurantId) => {
    try {
        const restaurant = await Restaurant.findByPk(restaurantId)
        if(restaurant) {
            Promise.resolve()
        } else {
            Promise.reject(new Error(`The restaurant with id ${restaurantId} does not exist.`))
        }
    } catch (err) {
        Promise.reject(new Error(err))
    }
}

const productsNotEmpty = async (products) => {
    try {
        for({productId, quantity} of products) {
            if(quantity < 1){
                return Promise.reject(new Error(`The quantity is ${quantity} and it must be greater than 0`))
            } else if(productId < 1) {
                return Promise.reject(new Error(`The productId is ${productId} and it must be greater than 0`))
            } else {
                return Promise.resolve()
            }
        }
    } catch (err) {
        Promise.reject(new Error(err))
    }
}

const productsAvailable = async (products) => {
    try {
        for( {productId, availability} of products) {
            if (availability === 0) {
               return Promise.reject(new Error(`Product ${productId} is not available`))
            } else {
               return Promise.resolve()
            }
        }
    } catch (err) {
        Promise.reject(new Error(err))
    }
}

const productsSameRestaurant = async (products) => {
    try {
        const orderRestId = Order.restaurantId
        for ( {productId, restaurantId} of products) {
            if (!(restaurantId === orderRestId)){
               return Promise.reject(new Error(`Product ${productid} does not belong to restaurant ${orderRestId}`))
            } else {
               return Promise.resolve()
            }
        }
    } catch (err) {
        Promise.reject(new Error (err))
    }
}


const create = [
    check('createdAt').exists().isDate( { format: 'YYYY-MM-DD hh:mm:ss'} ),
    check('startedAt').optional({ nullable: true, checkFalsy: true }).isDate( { format: 'YYYY-MM-DD hh:mm:ss'} ),
    check('sentAt').optional({ nullable: true, checkFalsy: true }).isDate( { format: 'YYYY-MM-DD hh:mm:ss'} ),
    check('deliveredAt').optional({ nullable: true, checkFalsy: true }).isDate( { format: 'YYYY-MM-DD hh:mm:ss'} ),
    check('price').exists().isFloat({ min: 0 }).toFloat(),
    check('address').exists().isString().isLength( { min: 1, max: 255 }).trim(),
    check('shippingCosts').exists().Float({ min: 0}).toFloat(),

    check('restaurantId').exists().custom(restaurantExists),
    check('products').exists().notEmpty().custom(productsNotEmpty),
    check('products').exists().custom(productsAvailable),
    check('products').exists().custom(productsSameRestaurant)


]
// TODO: Include validation rules for update that should:
// 1. Check that restaurantId is NOT present in the body.
// 2. Check that products is a non-empty array composed of objects with productId and quantity greater than 0
// 3. Check that products are available
// 4. Check that all the products belong to the same restaurant of the originally saved order that is being edited.
// 5. Check that the order is in the 'pending' state.
const update = [

]

export { create, update }
