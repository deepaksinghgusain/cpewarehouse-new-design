"use client"

import { useEffect, useState } from "react"
import { ShoppingCart, Minus, Plus, Trash2, LoaderCircle } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"

import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import Image from "next/image"
import { Badge } from "../ui/badge"
import Link from "next/link"
import { RootState, AppDispatch } from "@/store/store"
import { updateCartRequest } from "@/store/actions/cart-actions"
import { imageUrl as imageUrlConstant } from "@/lib/constants"

const getCartItemPrice = (item: any) => {
    const attributes = item.course?.data?.attributes ?? item.course?.attributes ?? item.course ?? {}

    const discount = attributes.discount ?? item.discount
    const discountedPrice = attributes.discounted_price ?? item.discounted_price
    const price = Number(attributes.price ?? item.course?.price ?? item.price ?? 0)

    if (discount != null && Number(discount) !== 0) return Math.max(Number(discount), 0)
    if (discountedPrice != null && Number(discountedPrice) !== 0) return Number(discountedPrice)
    return price
}

export function CartComponent({ trigger }: { trigger?: React.ReactElement }) {
    const [mounted, setMounted] = useState(false)
    const dispatch = useDispatch<AppDispatch>()

    const cartItems = useSelector((state: RootState) => state.cart.items)
    const cart = useSelector((state: RootState) => state.cart)
    const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated)

    const resolveText = (val: any) => {
        if (val == null) return '';
        if (typeof val === 'string' || typeof val === 'number') return val;
        if (typeof val === 'object') {
            if (val.data && (typeof val.data === 'string' || typeof val.data === 'number')) return val.data;
            if (val.data && val.data.attributes) return val.data.attributes.title || val.data.attributes.name || '';
            if (val.attributes) return val.attributes.title || val.attributes.name || '';
        }
        return '';
    }

    const [open, setOpen] = useState(false)

    const subtotal = cartItems.reduce(
        (acc: number, item: any) => acc + getCartItemPrice(item) * (item.qty || item.quantity || 1),
        0
    )

    const increaseQty = (item: any) => {
        const qty = (item.qty || item.quantity || 1) + 1
        dispatch(updateCartRequest({ item, qty }))
    }

    const decreaseQty = (item: any) => {
        const currentQty = item.qty || item.quantity || 1
        if (currentQty <= 1) return
        dispatch(updateCartRequest({ item, qty: currentQty - 1 }))
    }

    const removeCartItem = (item: any) => {
        dispatch(updateCartRequest({ item, remove: true }))
    }

    useEffect(() => {
        setMounted(true)
    }, [])

    if (mounted) {
        return (
            <div className="flex items-center justify-center bg-white ">
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger asChild>
                        {trigger ?? (
                            <Button variant="default" className="relative rounded-2xl px-2 sm:px-6" aria-label="Open shopping cart">
                                <Image src="/assets/images/cart.gif" height={30} width={30} className="h-[30px] w-[30px]" alt="" />
                                {isAuthenticated && cartItems.length > 0 && (
                                    <Badge className="bg-blue-600 text-white absolute -top-1 right-[6px]">
                                        {cartItems.length}
                                    </Badge>
                                )}
                            </Button>
                        )}
                    </SheetTrigger>

                    <SheetContent className="w-full sm:max-w-lg flex flex-col z-[60] bg-white border border-gay-200">
                        <SheetHeader>
                            <SheetTitle className="text-2xl font-bold">
                                Shopping Cart
                            </SheetTitle>
                        </SheetHeader>

                        {!isAuthenticated ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-4">
                                <ShoppingCart className="w-14 h-14 text-gray-400" />
                                <p className="text-gray-600 text-center">Please login to view your cart</p>
                                <Button
                                    onClick={() => setOpen(false)}
                                    className="rounded-2xl h-12 w-[90%] text-base bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
                                    asChild
                                >
                                    <Link href="/login">Go to Login</Link>
                                </Button>
                            </div>
                        ) : (
                            <>
                                <div className="flex-1 overflow-y-auto mt-6 space-y-5 p-5">
                                    {cartItems.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                            <ShoppingCart className="w-14 h-14 mb-3" />
                                            <p>Your cart is empty</p>
                                        </div>
                                    ) : (
                                        cartItems.map((item: any) => {
                                            const rawTitle =
                                                item.course?.data?.attributes?.title ||
                                                item.course?.title ||
                                                item.name;
                                            const title = resolveText(rawTitle) || "Course"
                                            const slug =
                                                item.course?.slug ||
                                                item.slug ||
                                                null
                                            const category =
                                                item.course?.data?.attributes?.category?.data?.attributes?.title ||
                                                item.course?.category ||
                                                item.category ||
                                                null
                                            const price = getCartItemPrice(item)
                                            const qty = item.qty || item.quantity || 1
                                            const itemTotal = price * qty
                                            const imageUrl =
                                                imageUrlConstant + item.course?.url ||
                                                "/assets/images/cart.gif"


                                            return (
                                                <div
                                                    key={item.courseId || item.id || title}
                                                    className="flex gap-4 border rounded-2xl border-gray-200 p-4 shadow-sm"
                                                >
                                                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-100">
                                                        {imageUrl && (
                                                            <Image
                                                                src={imageUrl}
                                                                alt={title}
                                                                width={96}
                                                                height={96}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="flex flex-1 flex-col justify-between">
                                                        <div>
                                                            <h3 className="font-semibold text-lg">
                                                                {slug ? (
                                                                    <Link href={`/course/${slug}`} className="hover:text-blue-600 transition">
                                                                        {title}
                                                                    </Link>
                                                                ) : (
                                                                    title
                                                                )}
                                                            </h3>
                                                            <p className="text-gray-500 text-sm">
                                                                $ {Number(price ?? 0).toFixed(2)} x {qty} Enrollment(s) = $ {itemTotal.toFixed(2)}
                                                            </p>
                                                        </div>

                                                        <div className="flex items-center justify-between mt-3">
                                                            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    onClick={() => decreaseQty(item)}
                                                                    disabled={cart.isUpdating}
                                                                >
                                                                    <Minus className="w-4 h-4" />
                                                                </Button>

                                                                <span className="flex min-w-8 justify-center px-2 text-sm" aria-live="polite">
                                                                    {cart.isUpdating
                                                                        ? <LoaderCircle className="h-4 w-4 animate-spin" aria-label="Updating quantity" />
                                                                        : qty}
                                                                </span>

                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    onClick={() => increaseQty(item)}
                                                                    disabled={cart.isUpdating}
                                                                >
                                                                    <Plus className="w-4 h-4" />
                                                                </Button>
                                                            </div>

                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => removeCartItem(item)}
                                                                disabled={cart.isUpdating}
                                                            >
                                                                <Trash2 className="w-5 h-5 text-red-500" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    )}
                                </div>

                                {cartItems.length > 0 && (
                                    <div className="p-5 border-t border-gray-200">
                                        <Separator className="my-4" />

                                        {cart.discountCode && (
                                            <>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between text-lg font-semibold">
                                                        <span>Sub Total</span>
                                                        <span>$ {Number(subtotal ?? 0).toFixed(2)}</span>
                                                    </div>
                                                </div>
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between text-lg font-semibold">
                                                        <span>Discount Code</span>
                                                        <span>{cart.discountCode}</span>
                                                    </div>
                                                    <div className="flex items-center text-red-500 justify-between text-lg font-semibold">
                                                        <span>Discount Price</span>
                                                        <span>- $ {Number(cart.discountPrice ?? 0).toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between text-lg font-semibold">
                                                <span>Total</span>
                                                <span>$ {Number(cart.finalPrice ?? 0).toFixed(2)}</span>
                                            </div>
                                        </div>

                                        <SheetFooter className="mt-6">
                                            <Button
                                                onClick={() => setOpen(false)}
                                                className="w-full rounded-2xl h-12 text-base bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link href="/checkout">Checkout</Link>
                                            </Button>
                                        </SheetFooter>
                                    </div>
                                )}
                            </>
                        )}
                    </SheetContent>
                </Sheet>
            </div>
        )
    }

}
