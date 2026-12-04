function asRecord(value: unknown): Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
        ? value as Record<string, unknown>
        : {};
}

function toPrice(value: unknown): number | undefined {
    if (value == null || value === '') return undefined;
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : undefined;
}

export function getCartItemPrice(item: unknown): number {
    const cartItem = asRecord(item);
    const course = asRecord(cartItem.course);
    const courseData = asRecord(course.data);
    const attributes = asRecord(courseData.attributes ?? course.attributes ?? course);

    const cartPrice = toPrice(attributes.cartPrice ?? cartItem.cartPrice);
    if (cartPrice !== undefined) return cartPrice;

    const discount = toPrice(attributes.discount ?? cartItem.discount);
    if (discount !== undefined && discount > 0) return discount;

    const discountedPrice = toPrice(
        attributes.discountedPrice ??
        attributes.discounted_price ??
        cartItem.discountedPrice ??
        cartItem.discounted_price
    );
    if (discountedPrice !== undefined && discountedPrice > 0) return discountedPrice;

    return toPrice(attributes.price ?? course.price ?? cartItem.price) ?? 0;
}
