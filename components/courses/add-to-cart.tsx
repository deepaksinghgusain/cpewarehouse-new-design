"use client";

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useState } from 'react'
import { useDispatch } from 'react-redux';
import { addToCartRequest } from '@/store/actions/cart-actions';
import { toast } from 'react-toastify';
import { ApolloClient, ApolloLink, gql, HttpLink, InMemoryCache } from '@apollo/client';

const httpLink = new HttpLink({
  uri: process.env.NEXT_PUBLIC_API_BASE_URL + "/graphql",
});

const authLink = new ApolloLink((operation, forward) => {
  const token = localStorage.getItem("token");

  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      Authorization: token ? `Bearer ${token}` : "",
    },
  }));

  return forward(operation);
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

export async function checkAlreadyCoursePurchased(id: number, email: string) {
  const { data }: { data: any } = await client.query({
    query: getAlreadyCoursePurchasedGQL(id, email),
    fetchPolicy: "network-only",
  });

  if (!data) return {};

  return data;
}

function getAlreadyCoursePurchasedGQL(id: number, email: string) {
  return gql`query{
      userCourses( sort: ["purchasedOn:desc"],
       pagination:{limit:-1},
       filters:
       {
         user:{email :{ eq: "${email}" }}
         course:{id :{ eq: ${id}}}
       }){
        data{
         id
           attributes{
             status
             completedOn
             joinUrl
             course{
               data{
                 id
                   attributes{
                     title
                     startDate
                     slug
                     webinarId
                     videoUrl
                     
                       category{
                         data{
                           attributes{
                             title
                           }
                         }
                       }
                   }
               }
             }
             user{
               data{
                 id
                 attributes{
                   username
                 }
               }
             }
            }
           }  
         }
       }`;
}

const AddToCart = ({ course, quantity, type, absolute = true, className }: { course: any, quantity: number, type?: string, absolute?: boolean, className?: string }) => {

  const [isPurchased, setIsPurchased] = useState(false)
  const dispatch = useDispatch()
  const router = useRouter()
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const callbackUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  async function enrollNow2(selectedCourse: any) {
    const isPackage = type === "package";
    const attributes = selectedCourse?.attributes ?? selectedCourse;

    const coursesConnection = attributes?.courses;
    const packageCourses = Array.isArray(coursesConnection)
      ? coursesConnection
      : Array.isArray(coursesConnection?.data)
        ? coursesConnection.data
        : null;

    if (isPackage && packageCourses !== null && packageCourses.length === 0) {
      toast.error("This package has no courses");
      return;
    }

    const isExpiredLiveCourse = (item: any) => {
      const itemAttributes = item?.attributes ?? item;
      const category =
        itemAttributes?.category?.data?.attributes?.title?.toLowerCase();
      const endDate = new Date(itemAttributes?.endDate).getTime();

      return category === "live" && Number.isFinite(endDate) && endDate < Date.now();
    };

    const hasExpiredCourse = isPackage
      ? (packageCourses ?? []).some(isExpiredLiveCourse)
      : isExpiredLiveCourse(selectedCourse);

    if (hasExpiredCourse) {
      toast.error("Course expired");
      return;
    }

    const courseId = Number(selectedCourse?.id ?? attributes?.id ?? 0);

    const includedCoursesPrice = (packageCourses ?? []).reduce((total: number, item: any) => {
      const itemAttributes = item?.attributes ?? item;
      const discount = Number(itemAttributes?.discount ?? 0);
      const coursePrice = discount > 0
        ? discount
        : Number(itemAttributes?.price ?? 0);

      return total + coursePrice;
    }, 0);

    // Use the package's own price when provided; otherwise use its included courses' total.
    const realPrice = isPackage
      ? attributes?.price != null
        ? Number(attributes.price)
        : includedCoursesPrice
      : Number(
        attributes?.discount ||
        attributes?.discountedPrice ||
        attributes?.price ||
        0
      );

    const cartCourse = isPackage
      ? { ...attributes, newprice: realPrice }
      : attributes;

    const token = localStorage.getItem("token");

    if (token && !isPackage) {
      const email = localStorage.getItem("email") || "";
      const res = await checkAlreadyCoursePurchased(courseId, email);
      const purchasedCourses = res?.userCourses?.data || [];
      const alreadyPurchased =
        purchasedCourses.length > 0 &&
        Number(purchasedCourses[0]?.attributes?.course?.data?.id) === courseId;

      if (alreadyPurchased) {
        toast.error("You have already purchased our course");
        return;
      }
    }

    const payload = {
      courseId: isPackage ? 0 : courseId,
      qty: quantity,
      course: cartCourse,
      total: realPrice * quantity,
      packageId: isPackage ? Number(selectedCourse?.id ?? attributes?.id ?? 0) : 0,
    };

    if (token) {
      dispatch(addToCartRequest(payload));
      toast.success(`Item ${attributes?.title ?? "Package"} is added to cart`);
    } else {
      localStorage.setItem("cartData", JSON.stringify(payload));
      toast.error("Please login first");
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    }
  }

  let baseClassName = className ? className : "absolute bottom-1 h-10 ml-2 add-to-card inline-flex justify-center items-center gap-2 overflow-hidden cursor-pointer bg-white";

  return (
    <div
      onClick={() => enrollNow2(course)}
      className={
        absolute
          ? baseClassName
          : className ?? "group add-to-card w-[200px] inline-flex items-center cursor-pointer border border-blue-500 h-10 justify-center gap-2 rounded-lg bg-white text-blue-500 hover:bg-blue-500 hover:text-white transition duration-300 ease-in-out"
      }
    >
      <div
        className={`text-base font-semibold ${absolute
          ? "text-[#156fee]"
          : "text-blue-500 group-hover:text-white"
          }`}
      >
        Add to cart
      </div>

      <div
        className={`w-5 h-5 ${absolute
          ? "text-[#156fee]"
          : "text-blue-500 group-hover:text-white"
          }`}
      >
        <svg width="21" height="20" viewBox="0 0 21 20" fill="none">
          <path
            d="M6.33398 14.1667L14.6673 5.83337M14.6673 5.83337H6.33398M14.6673 5.83337V14.1667"
            stroke="currentColor"
            strokeWidth="1.66667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  )
}

export default AddToCart