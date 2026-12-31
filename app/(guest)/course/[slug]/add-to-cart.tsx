"use client";

import AddToCart from "@/components/courses/add-to-cart";
import EnrollNowCart from "@/components/courses/enroll-now";
import ShareWithColleague from "@/components/share/ShareWithColleague";
import { imageUrl } from "@/lib/constants";
import { ChevronRight } from "lucide-react";
import { toUserTZ } from '@/lib/dates';
import Link from "next/link";
import React, { useEffect, useState } from "react";
import moment from "moment";

const AddToCardComponent = ({ courseData, instructor }: any) => {
  const [seats, setSeats] = useState(1);
  const [showShareModal, setShowShareModal] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const selectedCourse: any = {
    id: courseData?.id,
    attributes: courseData,
  };

  const categoryTitle = courseData?.category?.data?.attributes?.title;
  const webinarOption = courseData?.Option_live_webinar;

  const targetDateMs = moment(courseData?.startDate).valueOf();

  useEffect(() => {
    if (!Number.isFinite(targetDateMs)) return;

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetDateMs]);

  const renderCountdownHeading = () => {
    if (webinarOption) {
      return (
        <h3 className="font-bold text-white bg-black px-4 py-2 rounded" style={{ textTransform: "none" }}>
          {webinarOption}
        </h3>
      );
    }

    if (categoryTitle !== "Live") return null;

    const remainingMs = targetDateMs - now;
    if (!Number.isFinite(remainingMs) || remainingMs <= 0) return null;

    const totalSeconds = Math.floor(remainingMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const countdownUnits = [
      { value: days, label: "Days" },
      { value: hours, label: "Hours" },
      { value: minutes, label: "Mins" },
      { value: seconds, label: "Secs" },
    ];

    return (
      <div
        role="timer"
        className="flex flex-nowrap items-center gap-3 sm:gap-4"
        aria-label={`${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds to go`}
      >
        {countdownUnits.map((unit) => (
          <div
            key={unit.label}
            className="flex h-[72px] w-[72px] shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-[#ff0066] bg-white text-[#071b4d]"
          >
            <span className="text-[28px] font-semibold leading-none tabular-nums">
              {unit.value}
            </span>
            <span className="mt-2 text-xs font-semibold uppercase leading-none">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="grid w-full grid-cols-1 gap-8 bg-white sm:mt-10 lg:grid-cols-6 lg:gap-2 mx-auto w-[calc(100%-1rem)] sm:w-[90%]">
      <div className="flex w-full flex-col items-start gap-8 lg:col-span-4 lg:gap-12 p-4 sm:p-0">
        <div className="flex-col justify-start items-start gap-6 flex">
          <div className="self-stretch  flex-col justify-start items-start gap-4 flex">
            <div className="justify-start items-center gap-3 inline-flex">
              <div className="justify-center items-center flex">
                <Link
                  href="/course-catalog"
                  className="text-[#475467] text-sm font-medium font-['Inter'] leading-tight"
                >
                  Course catalogue
                </Link>
              </div>
              <div className="relative  overflow-hidden">
                <ChevronRight className="w-4 h-4" />
              </div>
              <div className="justify-center items-center flex">
                <div className="text-sm font-semibold font-['Inter'] leading-tight">
                  {courseData?.category?.data?.attributes?.title === "Recorded"
                    ? "Self Study"
                    : courseData?.category?.data?.attributes?.title}
                </div>
              </div>
              <div className="relative  overflow-hidden">
                <ChevronRight className="w-4 h-4" />
              </div>
              <div className="justify-center items-center flex">
                <div className="text-[#088ab2] text-sm font-semibold font-['Inter'] leading-tight">
                  {courseData?.fieldOfStudy}
                </div>
              </div>
            </div>
            <div className="self-stretch w-[90%] text-2xl font-semibold leading-8 sm:text-3xl sm:leading-[38px]">
              {courseData?.title}
            </div>
            <div className="flex w-full flex-wrap items-center justify-start gap-x-10 gap-y-4 self-stretch">
              {renderCountdownHeading()}
              <div className="pl-1 pr-2.5 py-1 rounded-full justify-start items-center gap-3 inline-flex">
                <div className="justify-start text-gray-500 text-base font-semibold font-['Inter'] line-through leading-9">
                  ${courseData?.price * seats}
                </div>
                <div className="text-[#0e9384] text-[32px] font-semibold font-['Inter'] leading-[38px]">
                  ${((courseData?.discount ? courseData?.discount : courseData?.price) * seats)}
                </div>
              </div>

            </div>
          </div>
        </div>
        <div className="relative w-full">
          <div className="w-full">
            <div className="flex w-full items-center gap-3 sm:gap-5">
              <div className="justify-start items-center gap-2 flex">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full sm:h-16 sm:w-16">
                  <img className="h-full w-full object-cover"
                    src={imageUrl + instructor?.image?.data?.attributes?.url}
                    alt=""
                  />
                </div>
                <div className="text-sm font-semibold leading-normal text-[#344054] sm:text-base">
                  {instructor?.firstName + " " + instructor?.lastName}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="self-stretch h-[30px]"></div>
      </div>
      <div className="flex w-full items-start justify-start gap-4 lg:col-span-2">
        <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-[#eaecf0] bg-white shadow-[0_12px_28px_-12px_rgba(16,24,40,0.18)]">
          <div className="w-full">
            <div className="self-stretch px-5 pt-5 sm:px-6 sm:pt-6">
              {courseData?.category?.data?.attributes?.title !== "Recorded" &&
                courseData?.category?.data?.attributes?.title !== "eBook" && (
                  <div className="flex h-7 flex-col items-start justify-start gap-1">
                    <div className="self-stretch text-base font-semibold leading-7 text-[#101828] sm:text-lg">
                      Available Date(s)
                    </div>
                  </div>
                )}
            </div>
          </div>
          <div className="flex w-full flex-col">
            {courseData?.category?.data?.attributes?.title !== "Recorded" &&
              courseData?.category?.data?.attributes?.title !== "eBook" && (
                <div className="w-full pt-3">
                  <div className="self-stretch px-5 pb-4 sm:px-6 sm:pb-5">
                    <div className="w-full self-stretch flex-col justify-start items-start gap-5">
                      <div className="flex w-full flex-col items-start justify-start gap-4">
                        <div className="flex w-full min-w-0 flex-col items-start justify-start gap-[11px]">
                          <div className="flex min-w-0 items-start gap-3">
                            <label className="relative flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center">
                              <input
                                type="checkbox"
                                name="available-date"
                                defaultChecked
                                className="peer absolute inset-0 h-5 w-5 cursor-pointer appearance-none rounded-[6px] border border-[#d0d5dd] bg-white checked:border-[#155dee] checked:bg-[#155dee]"
                              />
                              <svg
                                viewBox="0 0 12 12"
                                fill="none"
                                className="pointer-events-none relative h-3 w-3 opacity-0 peer-checked:opacity-100"
                                aria-hidden="true"
                              >
                                <path
                                  d="M2.25 6L4.75 8.5L9.75 3.5"
                                  stroke="white"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </label>
                            <div className="flex min-w-0 items-start gap-3">
                              <div className="inline-flex min-w-0 flex-col items-start justify-start">
                                <div className="w-full break-words text-sm font-normal leading-6 text-[#475467] sm:text-base">
                                  {(() => {
                                    const s = toUserTZ(courseData?.startDate);
                                    const e = toUserTZ(courseData?.endDate);
                                    return (
                                      <>
                                        {s ? s.format('dddd MMM D YYYY') : ''} |
                                        {s ? ` ${s.format('h:mm a').toUpperCase()}` : ''} -
                                        {e ? ` ${e.format('h:mm a').toUpperCase()}` : ''}
                                        {s ? ` ${s.format('z')}` : ''}
                                      </>
                                    );
                                  })()}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            <div className="flex w-full flex-col items-center overflow-hidden bg-white pt-2">
              {courseData?.category?.data?.attributes?.title !== "Recorded" &&
                courseData?.category?.data?.attributes?.title !== "eBook" && (
                  <div className="self-stretch px-5 pt-0 sm:px-6">
                    <div className="flex w-full flex-col items-start justify-start gap-3">
                      <div className="flex w-full items-center justify-center gap-4 sm:gap-6">
                        <div
                          onClick={() => setSeats(seats - 1)}
                          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-[#d0d5dd] bg-white shadow-sm transition-colors hover:bg-gray-50 sm:h-10 sm:w-10"
                        >
                          <div className="flex h-4 w-4 items-center justify-center">
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 20 20"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <g id="minus">
                                <path
                                  id="Icon"
                                  d="M4.16602 10H15.8327"
                                  stroke="#344054"
                                  strokeWidth="1.66667"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </g>
                            </svg>
                          </div>
                        </div>
                        <input
                          type="text"
                          disabled
                          className="form-control w-8 border-0 bg-transparent p-0 text-center text-2xl font-bold text-[#101828] disabled:opacity-100"
                          value={seats}
                          onChange={() => { }}
                        />
                        <div
                          onClick={() => setSeats(seats + 1)}
                          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-[#d0d5dd] bg-white shadow-sm transition-colors hover:bg-gray-50 sm:h-10 sm:w-10"
                        >
                          <div className="flex h-4 w-4 items-center justify-center">
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 20 20"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <g id="plus">
                                <path
                                  id="Icon"
                                  d="M9.99935 4.16675V15.8334M4.16602 10.0001H15.8327"
                                  stroke="#344054"
                                  strokeWidth="1.66667"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </g>
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              <div className="grid w-full grid-cols-1 items-stretch gap-6 px-5 pt-3 min-[480px]:grid-cols-2 sm:px-6">
                <EnrollNowCart
                  course={selectedCourse}
                  quantity={seats}
                  className="flex h-11 w-full cursor-pointer items-center justify-center rounded-lg border-2 border-[#2970fe] bg-[#2970fe] px-3 text-center transition-colors hover:bg-[#1d4ed8]"
                />
                <AddToCart
                  course={selectedCourse}
                  quantity={seats}
                  absolute={false}
                  className="group add-to-card inline-flex h-11 w-full min-w-0 items-center justify-center gap-2 rounded-lg border border-blue-500 bg-white px-3 text-blue-500 transition-colors hover:bg-blue-500 hover:text-white"
                />
              </div>

              <div className="w-full px-5 py-3 text-center sm:px-6">
                <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-0.5">
                  <div className="flex flex-wrap items-center justify-center gap-x-1.5">
                    <span className="text-base font-normal leading-7 text-[#475467]">
                      For Group Enrollments
                    </span>
                    <Link
                      href="/contact-us"
                      target="_blank"
                      className="text-base font-bold leading-7 text-[#db6803]"
                    >
                      Contact us
                    </Link>

                    <svg
                      className="ml-1 inline shrink-0"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g id="phone-call-01">
                        <path
                          id="Icon"
                          d="M14.0497 6C15.0264 6.19057 15.924 6.66826 16.6277 7.37194C17.3314 8.07561 17.8091 8.97326 17.9997 9.95M14.0497 2C16.0789 2.22544 17.9713 3.13417 19.4159 4.57701C20.8606 6.01984 21.7717 7.91101 21.9997 9.94M10.2266 13.8631C9.02506 12.6615 8.07627 11.3028 7.38028 9.85323C7.32041 9.72854 7.29048 9.66619 7.26748 9.5873C7.18576 9.30695 7.24446 8.96269 7.41447 8.72526C7.46231 8.65845 7.51947 8.60129 7.63378 8.48698C7.98338 8.13737 8.15819 7.96257 8.27247 7.78679C8.70347 7.1239 8.70347 6.26932 8.27247 5.60643C8.15819 5.43065 7.98338 5.25585 7.63378 4.90624L7.43891 4.71137C6.90747 4.17993 6.64174 3.91421 6.35636 3.76987C5.7888 3.4828 5.11854 3.4828 4.55098 3.76987C4.2656 3.91421 3.99987 4.17993 3.46843 4.71137L3.3108 4.86901C2.78117 5.39863 2.51636 5.66344 2.31411 6.02348C2.08969 6.42298 1.92833 7.04347 1.9297 7.5017C1.93092 7.91464 2.01103 8.19687 2.17124 8.76131C3.03221 11.7947 4.65668 14.6571 7.04466 17.045C9.43264 19.433 12.295 21.0575 15.3284 21.9185C15.8928 22.0787 16.1751 22.1588 16.588 22.16C17.0462 22.1614 17.6667 22 18.0662 21.7756C18.4263 21.5733 18.6911 21.3085 19.2207 20.7789L19.3783 20.6213C19.9098 20.0898 20.1755 19.8241 20.3198 19.5387C20.6069 18.9712 20.6069 18.3009 20.3198 17.7333C20.1755 17.448 19.9098 17.1822 19.3783 16.6508L19.1835 16.4559C18.8339 16.1063 18.6591 15.9315 18.4833 15.8172C17.8204 15.3862 16.9658 15.3862 16.3029 15.8172C16.1271 15.9315 15.9523 16.1063 15.6027 16.4559C15.4884 16.5702 15.4313 16.6274 15.3644 16.6752C15.127 16.8453 14.7828 16.904 14.5024 16.8222C14.4235 16.7992 14.3612 16.7693 14.2365 16.7094C12.7869 16.0134 11.4282 15.0646 10.2266 13.8631Z"
                          stroke="#6941C6"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
              <div className="flex w-full items-center justify-center border-t border-[#f2f4f7] px-5 py-2">
                <div className="mr-2 cursor-pointer">
                  <svg
                    fill="#000000"
                    className="h-5 w-5 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <g id="share">
                      <g>
                        <path d="M20,24H0V4h11v2H2v16h16v-9h2V24z M12.7,12.7l-1.4-1.4L20.6,2H14V0h10v10h-2V3.4L12.7,12.7z" />
                      </g>
                    </g>
                  </svg>
                </div>
                <button
                  onClick={() => setShowShareModal(true)}
                  className="cursor-pointer text-base font-medium leading-7 text-[#18212f] transition-colors hover:text-[#db6803]"
                >
                  Share with Colleague
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Share with Colleague Modal Popup */}
      <ShareWithColleague
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        courseId={courseData?.id}
        courseTitle={courseData?.title}
        courseSlug={courseData?.slug}
        onSuccess={() => setShowShareModal(false)}
      />
    </div>
  );
};

export default AddToCardComponent;
