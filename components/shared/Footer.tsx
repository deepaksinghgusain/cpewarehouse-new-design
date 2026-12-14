"use client"

import { getCommonData } from '@/services/common';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store/store';
import { setFooterData } from '@/store/reducers/common-reducer';

const imageUrl = `${process.env.NEXT_PUBLIC_IMAGE_END_POINT}`

export const Footer = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { footerTop, footerMiddle, footerBottom, footerLoaded } = useSelector(
    (state: RootState) => state.common,
  );
  const pathname = usePathname();

  useEffect(() => {
    if (footerLoaded) return;

    let isMounted = true;
    const getFooterData = async () => {
      const response = await getCommonData();
      const attributes = response?.data?.attributes;

      if (isMounted && attributes) {
        dispatch(setFooterData({
          footerTop: attributes.footer_top ?? null,
          footerMiddle: attributes.footer_middle ?? null,
          footerBottom: attributes.footer_bottom ?? null,
        }));
      }
    };

    getFooterData();
    return () => {
      isMounted = false;
    };
  }, [dispatch, footerLoaded])

  if (pathname !== "/login" && pathname !== "/register") {

    return (

      <footer className="bg-gray-50 border-t border-gray-200">
        <div className='w-[90%] mx-auto '>

          <div className="flex flex-col sm:flex-row justify-between items-center px-8 py-6 border-b border-gray-200">
            <div>
              <h2 className="font-semibold text-gray-800">{footerTop?.title}</h2>
              <p className="text-sm text-gray-600">
                {footerTop?.sub_title}
              </p>
            </div>
            <Link href={footerTop?.button?.href ?? ""}
              className="bg-[#2970fe] text-white text-sm font-medium px-5 py-2 rounded-full shadow hover:bg-indigo-700">
              {footerTop?.button?.label}
            </Link>
          </div>

          {
            footerMiddle && footerMiddle.length > 0 &&
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 px-8 py-10 text-sm text-gray-700">
              {
                footerMiddle.map((list, index) => (
                  <div key={index}>
                    <h3 className="text-gray-900 font-medium mb-4">{list.title}</h3>

                    <ul className="space-y-2">
                      {
                        list.item.length > 0 && list.item.map((item, index) => (
                          <li key={index}>
                            <Link href={item.href ?? ""} className="hover:underline">
                              {item.icon?.data ? <Image src={imageUrl + item.icon.data.attributes?.url} alt="icon" height={15} width={15} /> : item.label}
                            </Link>
                          </li>
                        ))
                      }
                    </ul>
                  </div>
                ))
              }
            </div>
          }

          <div className="flex justify-between items-center px-8 py-6 border-t border-gray-200 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              {footerBottom?.image?.data?.attributes?.url && <Image src={imageUrl + footerBottom?.image?.data?.attributes?.url} alt="Logo" height={50} width={200} />}
            </div>
            <p>{footerBottom?.copyright}</p>
          </div>
        </div>

      </footer>
    )
  }
}
