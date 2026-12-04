'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { formatPrice } from '@/lib/formatPrice';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://learning-platform-backend-sa8z.onrender.com';

interface Course {
  _id: string;
  title: string;
  description: string;
  price: number;
  enrolledStudents?: number;
  isEnrolled?: boolean;
}

export default function CoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [showEnrollmentSuccess, setShowEnrollmentSuccess] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState('');
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (!showPaymentModal && !showEnrollmentSuccess) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (showPaymentModal && !loading) setShowPaymentModal(false);
      if (showEnrollmentSuccess) setShowEnrollmentSuccess(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showPaymentModal, showEnrollmentSuccess, loading]);

  const fetchCourses = async () => {
    setCoursesError('');
    try {
      const response = await axios.get<{ data: Course[] }>(`${API_URL}/api/courses`);
      setCourses(response.data.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setCoursesError('We could not load the courses. Please check your connection and try again.');
    } finally {
      setCoursesLoading(false);
    }
  };

  const handleJoinCourse = async (course: Course) => {
    setSelectedCourse(course);
    setPaymentError('');
    setShowPaymentModal(true);
  };

  const handlePayment = async () => {
    if (!selectedCourse) return;
    
    try {
      setLoading(true);
      setPaymentError('');
      // Initialize Razorpay
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: selectedCourse.price * 100, // amount in smallest currency unit
        currency: "INR",
        name: "Learning Platform",
        description: `Payment for ${selectedCourse.title}`,
        handler: async function (response: any) {
          try {
            // Verify payment on backend
            await axios.post(`${API_URL}/api/courses/${selectedCourse._id}/enroll`, {
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature
            });
            
            setShowPaymentModal(false);
            setShowEnrollmentSuccess(true);
            fetchCourses();
            
            setTimeout(() => {
              setShowEnrollmentSuccess(false);
              setSelectedCourse(null);
            }, 3000);
          } catch (error) {
            console.error('Error verifying payment:', error);
            setPaymentError(
              'Your payment went through, but we could not confirm your enrollment. Please contact support before paying again.'
            );
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: "#6366f1",
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Error initiating payment:', error);
      setPaymentError('We could not start the payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['learner']}>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Available Courses</h1>

        {/* Enrollment Success Modal */}
        <AnimatePresence>
          {showEnrollmentSuccess && selectedCourse && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="enrollment-success-title"
                className="bg-white dark:bg-gray-800 p-8 rounded-lg max-w-md text-center"
              >
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h2 id="enrollment-success-title" className="text-2xl font-bold mb-2">Enrollment Successful!</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  You have successfully enrolled in {selectedCourse.title}
                </p>
                <button
                  onClick={() => setShowEnrollmentSuccess(false)}
                  className="btn-primary"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Payment Modal */}
        <AnimatePresence>
          {showPaymentModal && selectedCourse && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="payment-modal-title"
                className="bg-white dark:bg-gray-800 p-8 rounded-lg max-w-md text-center"
              >
                <h2 id="payment-modal-title" className="text-2xl font-bold mb-4">Confirm Enrollment</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Do you want to join {selectedCourse.title}?
                </p>
                <p className="text-xl font-semibold mb-6">
                  Price: {formatPrice(selectedCourse.price)}
                </p>
                {paymentError && (
                  <p role="alert" className="text-red-500 text-sm mb-4">
                    {paymentError}
                  </p>
                )}
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="btn-secondary"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePayment}
                    className="btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Processing...' : 'Proceed to Payment'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {coursesLoading && (
          <p role="status" className="text-gray-500 dark:text-gray-400">
            Loading courses...
          </p>
        )}

        {!coursesLoading && coursesError && courses.length === 0 && (
          <div role="alert" className="card text-center space-y-4">
            <p className="text-red-500">{coursesError}</p>
            <button
              onClick={() => {
                setCoursesLoading(true);
                fetchCourses();
              }}
              className="btn-primary"
            >
              Try again
            </button>
          </div>
        )}

        {!coursesLoading && !coursesError && courses.length === 0 && (
          <p className="text-gray-500 dark:text-gray-400">
            No courses are available yet. Please check back soon.
          </p>
        )}

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course._id} className="card hover:shadow-xl transition-shadow duration-300">
              <h3 className="text-xl font-semibold mb-2">{course.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {course.description}
              </p>
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-sm text-gray-500 block">
                    {course.enrolledStudents ?? 0}{' '}
                    {(course.enrolledStudents ?? 0) === 1 ? 'student' : 'students'} enrolled
                  </span>
                  <span className="text-lg font-semibold text-primary-600">
                    {formatPrice(course.price)}
                  </span>
                </div>
                <button
                  onClick={() => handleJoinCourse(course)}
                  disabled={course.isEnrolled}
                  className={`btn-primary ${
                    course.isEnrolled ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {course.isEnrolled ? 'Enrolled' : 'Join Course'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ProtectedRoute>
  );
}