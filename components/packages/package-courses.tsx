"use client"
import React from 'react'
import { toUserTZ } from '@/lib/dates';
import { imageUrl } from "@/lib/constants";
import Link from 'next/link';
import CourseCard from '../courses/CourseCard';

const PackageCourses = ({ courses }: any) => {
    // use toUserTZ for timezone-aware formatting

    return (
        <>
            {courses.length > 0 && (
                <section className="bg-[#f9fafb] mb-10">
                    <div className="container">
                        <div className="text-left text-[#101828] text-4xl font-semibold font-['Inter'] leading-[44px]">
                            Course Included
                        </div>

                        <div className="w-full my-8">
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                                {courses.map((course: any, index: number) => (
                                    <CourseCard key={index} course={course} />
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </>
    )
}

export default PackageCourses