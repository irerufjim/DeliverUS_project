// TODO: Include validation rules for create that should:
// 1. Check that restaurantId is present in the body and corresponds to an existing restaurant
// 2. Check that products is a non-empty array composed of objects with productId and quantity greater than 0
// 3. Check that products are available
// 4. Check that all the products belong to the same restaurant

const restaurantExists = async (restaurantId) => {
    return null
}

const create = [
    check('createdAt').exists().isDate( { format: 'YYYY-MM-DD hh:mm:ss'} ),
    check('startedAt').optional({ nullable: true, checkFalsy: true }).isDate( { format: 'YYYY-MM-DD hh:mm:ss'} ),
    check('sentAt').optional({ nullable: true, checkFalsy: true }).isDate( { format: 'YYYY-MM-DD hh:mm:ss'} ),
    check('deliveredAt').optional({ nullable: true, checkFalsy: true }).isDate( { format: 'YYYY-MM-DD hh:mm:ss'} ),
    check('price').exists().isFloat({ min: 0 }).toFloat(),
    check('address').exists().isString().isLength( { min: 1, max: 255 }).trim(),
    check('shippingCosts').exists().Float({ min: 0}).toFloat()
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
