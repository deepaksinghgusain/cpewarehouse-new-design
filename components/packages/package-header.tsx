"use client"
import React, { useState } from 'react'
import EnrollNowCart from '../courses/enroll-now';
import AddToCart from '../courses/add-to-cart';
import Link from 'next/link';
import { imageUrl } from "@/lib/constants";
import { Button } from '../ui/button';
import { Minus, Plus } from 'lucide-react';

const PackageHeader = ({ packageData, selectedCourse }: any) => {
    const [seats, setSeats] = useState(1);

    console.log("packageData", packageData);

    return (
        <div className="grid min-h-[500px] w-full grid-cols-1 items-center gap-8 px-4 py-8 sm:px-8 lg:grid-cols-7 lg:gap-2 lg:px-0 lg:pb-8"
            style={{
                backgroundImage: `
                    linear-gradient(
                    to bottom,
                    rgba(255, 255, 255, 0.6) 80%,
                    rgba(255, 255, 255, 0.6) 80%,
                    rgba(255, 255, 255, 0.6) 80%
                    ),
                    url(${imageUrl + packageData?.image?.data?.attributes?.url})
                `,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            }}>
            <div className="inline-flex w-full flex-col items-start justify-start gap-12 lg:col-span-4 lg:px-10">
                <div className="flex-col justify-start items-center gap-6 flex">
                    <div className="self-stretch  flex-col justify-start items-start gap-4 flex">

                        <div className="self-stretch text-3xl font-bold font-['Inter'] leading-[38px]">
                            {packageData?.title}
                        </div>

                    </div>
                </div>
            </div>

            <div className="inline-flex w-full items-start justify-start gap-4 lg:col-span-3 lg:px-10">
                <div className="flex w-full flex-wrap items-start justify-between gap-6">
                    {/* Left Section */}
                    <div className="space-y-4">
                        <div className="flex w-full flex-wrap items-stretch gap-4">
                            <div className="flex max-w-full overflow-hidden rounded-xl">
                                {/* Price */}
                                <div className="bg-emerald-600 px-4 py-0 text-white flex items-center gap-4">
                                    <span className="font-bold">
                                        ${((packageData?.discountedPrice ?? packageData?.price) ?? 0) * seats}
                                    </span>

                                    <span className="text-white/70 line-through">
                                        ${packageData?.price * seats}
                                    </span>
                                </div>

                                {/* Quantity */}
                                <div className="flex items-center bg-white">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="rounded-none h-full px-5 cursor-pointer"
                                         onClick={() => setSeats(seats - 1)}
                                    >
                                        <Minus className="h-5 w-5" />
                                    </Button>

                                    <div className="min-w-[70px] text-center text-2xl font-semibold">
                                        {seats}
                                    </div>

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="rounded-none h-full px-5 cursor-pointer"
                                         onClick={() => setSeats(seats + 1)}
                                    >
                                        <Plus className="h-5 w-5 text-emerald-600" />
                                    </Button>
                                </div>
                            </div>

                            <EnrollNowCart course={selectedCourse} type="package" quantity={seats} className="bg-emerald-600 hover:bg-emerald-700 text-white flex item-center rounded-xl px-5 h-10 tracking-wide"
                            />

                        </div>
                    </div>

                    {/* Right Section */}

                    <p className="text-sm text-muted-foreground max-w-md mt-4">
                        If you need to purchase{" "}
                        <span className="font-semibold">10 or more</span> enrollments,
                        please contact us.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default PackageHeader