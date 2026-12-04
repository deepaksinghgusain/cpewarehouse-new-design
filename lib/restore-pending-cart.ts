import { addToCartRequest } from '@/store/actions/cart-actions';
import { addItem } from '@/store/reducers/cart-reducer';
import type { AppDispatch } from '@/store/store';

export function restorePendingCart(dispatch: AppDispatch): boolean {
    const storedCart = localStorage.getItem('cartData');
    if (!storedCart) return false;

    try {
        const item = JSON.parse(storedCart);
        const hasItemId = Number(item?.courseId) > 0 || Number(item?.packageId) > 0;
        if (!item || typeof item !== 'object' || !hasItemId) {
            throw new Error('Saved cart item is missing a course or package ID.');
        }

        dispatch(addItem(item));
        dispatch(addToCartRequest(item));
        localStorage.removeItem('cartData');
        return true;
    } catch (error) {
        console.error('Unable to restore the saved cart item after login.', error);
        localStorage.removeItem('cartData');
        return false;
    }
}
