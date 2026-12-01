"use client";

import { imageUrl } from '@/lib/constants'
import { getAllCoursesForLive } from '@/services/course';
import { toUserTZ } from '@/lib/dates';
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import AddToCart from './add-to-cart';

const CourseCard = ({ course }: { course: any }) => {
    const instructors = course.attributes?.instructors?.data ?? [];
    const instructorNames = instructors
        .map((instructor: any) => `${instructor?.attributes?.firstName ?? ''} ${instructor?.attributes?.lastName ?? ''}`.trim())
        .filter((name: string) => name.length > 0);

    return (
        <div className="w-full">
            <div className="course-container relative flex h-full w-full flex-col overflow-hidden rounded-[10px] border border-sky-300/80 shadow shadow-sky-500/30">
                <div className="relative flex min-h-[164px] flex-none flex-col overflow-hidden rounded-t-[10px] bg-gradient-to-t from-cyan-300 to-indigo-600">
                    <div className="flex min-h-12 shrink-0 items-center border-t border-white/30 bg-white/30 px-4 py-2 backdrop-blur-xl">
                        <div className="text-sm font-bold leading-5 text-white">
                            Credits: {course.attributes?.creditsInfo}
                        </div>
                    </div>

                    <div className="ml-4 mt-3 pb-3">
                        <div className="flex flex-wrap gap-2">
                            {instructors.map((instructor: any, index: number) => (
                                <img
                                    key={index}
                                    className="h-12 w-12 shrink-0 rounded-full border border-white/50 object-cover"
                                    src={imageUrl + instructor?.attributes?.image?.data?.attributes?.url}
                                    alt={instructor?.attributes?.firstName || 'Instructor'}
                                />
                            ))}
                        </div>

                        <div className="mt-2 flex min-w-0 max-w-full flex-wrap gap-x-1 pr-3 text-sm font-semibold leading-5 text-white">
                            {instructorNames.map((name: string, index: number) => (
                                <span key={index} className="break-words">
                                    {name}{index < instructorNames.length - 1 ? <br /> : ''}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-4 flex h-full flex-col gap-[18px] px-5 pb-6">
                    <div className="flex flex-wrap items-center gap-2">
                        {course.attributes?.category?.data?.attributes?.title === "Live" && (
                            <div className="flex items-center gap-1.5 rounded-full border border-[#aaefc6] bg-[#ecfcf2] px-2.5 py-0.5">
                                <div className="relative h-2 w-2">
                                    <div className="absolute left-[1px] top-[1px] h-1.5 w-1.5 rounded-full bg-[#17b169]"></div>
                                </div>
                                <div className="text-center text-sm font-medium leading-tight text-[#057647]">Live webinar</div>
                            </div>
                        )}

                        <div className="inline-flex items-center rounded-full bg-pink-50 px-2.5 py-0.5 outline outline-1 outline-offset-[-1px] outline-pink-200">
                            <div className="text-center text-sm font-medium leading-tight text-pink-700">
                                {course?.attributes?.fieldOfStudy}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-start gap-2">
                        <Link href={`/course/${course.attributes?.slug}`}>
                            <div className="self-stretch text-lg font-semibold leading-7 text-[#101828]">
                                {course.attributes?.title}
                            </div>
                        </Link>

                        {course.attributes?.category?.data?.attributes?.title !== "Recorded" && (
                            <div className="self-stretch text-sm font-normal leading-normal text-Colors-Text-text-tertiary-(600)">
                                {(() => {
                                    const s = toUserTZ(course.attributes?.startDate);
                                    const e = toUserTZ(course.attributes?.endDate);
                                    return (
                                        <>
                                            {s ? s.format('dddd MMM D YYYY') : ''} |
                                            {s ? ` ${s.format('h:mm a').toUpperCase()}` : ''} -
                                            {e ? ` ${e.format('h:mm a').toUpperCase()}` : ''}
                                            {s ? ` ${s.format('z')}` : ''}
                                        </>
                                    )
                                })()}
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-4">
                    <AddToCart course={course} quantity={1} />
                </div>
            </div>
        </div>
    )



}

export default CourseCard