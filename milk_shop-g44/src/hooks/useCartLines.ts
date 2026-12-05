import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { removeFromCart } from "../redux/slices/cartSlice";
import { fetchCategoryData } from "../redux/slices/categorySlice";
import { fetchAccessoryData } from "../redux/slices/accessorySlice";
import type { CartItem } from "../types";

export interface CartLineProduct {
    id: string;
    name: string;
    price: number;
    image: string;
    stock: number;
    link: string;
}

export interface CartLine {
    item: CartItem;
    product: CartLineProduct;
}

interface CartLinesResult {
    lines: CartLine[];
    loading: boolean;
    error: string | null;
}

export function useCartLines(): CartLinesResult {
    const dispatch = useAppDispatch();
    const items = useAppSelector((state) => state.cart.items);
    const products = useAppSelector((state) => state.category.products);
    const accessories = useAppSelector((state) => state.accessory.accessories);
    const productError = useAppSelector((state) => state.category.error);
    const accessoryError = useAppSelector((state) => state.accessory.error);

    useEffect(() => {
        if (products.length === 0) {
            dispatch(fetchCategoryData());
        }
    }, [dispatch, products.length]);

    useEffect(() => {
        if (accessories.length === 0) {
            dispatch(fetchAccessoryData());
        }
    }, [dispatch, accessories.length]);

    const lines = items.flatMap((item): CartLine[] => {
        const product = products.find((p) => p.id === item.productId);
        if (product) {
            return [{
                item,
                product: {
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    stock: product.stock,
                    link: "/products/" + product.id,
                },
            }];
        }
        const accessory = accessories.find((a) => a.id === item.productId);
        if (accessory) {
            return [{
                item,
                product: {
                    id: accessory.id,
                    name: accessory.name,
                    price: accessory.price,
                    image: accessory.image,
                    stock: accessory.stock,
                    link: "/accessories/" + accessory.id,
                },
            }];
        }
        return [];
    });

    const dataLoaded = products.length > 0 && accessories.length > 0;
    const unresolved = items.filter((item) => !lines.some((line) => line.item.productId === item.productId));

    useEffect(() => {
        if (dataLoaded) {
            unresolved.forEach((item) => dispatch(removeFromCart(item.productId)));
        }
    }, [dataLoaded, unresolved.length, dispatch]);

    const error = unresolved.length > 0 ? productError || accessoryError : null;
    const loading = unresolved.length > 0 && !error && !dataLoaded;
    return { lines, loading, error };
}
