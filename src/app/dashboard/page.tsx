'use client';

import React, { useEffect, useState } from 'react';
import { Card, Typography, Button, Row, Col, Spin, message, Modal } from 'antd';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import axios from 'axios';
import { ArrowRightOutlined } from '@ant-design/icons';
import { formatPrice } from '@/lib/formatPrice';

const { Title } = Typography;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://learning-platform-backend-sa8z.onrender.com';

interface Chapter {
  _id: string;
  title: string;
  content: string;
  questions: any[];
}

interface Unit {
  _id: string;
  title: string;
  description: string;
  chapters: Chapter[];
}

interface Section {
  _id: string;
  title: string;
  description: string;
  units: Unit[];
}

interface Course {
  _id: string;
  title: string;
  description: string;
  sections: Section[];
  price: number;
  enrolledStudents?: number;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showEnrollmentConfirm, setShowEnrollmentConfirm] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoadError(false);
    try {
      if (user?.role === 'admin') {
        const createdCoursesRes = await axios.get<{ success: boolean; data: Course[] }>(`${API_URL}/api/courses/instructor`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setAllCourses(createdCoursesRes.data.data);
        setEnrolledCourseIds([]);
      } else {
        const allCoursesRes = await axios.get<{ success: boolean; data: Course[] }>(`${API_URL}/api/courses`);
        setAllCourses(allCoursesRes.data.data);

        const enrolledRes = await axios.get<{ success: boolean; data: Course[] }>(`${API_URL}/api/courses/enrolled`);
        setEnrolledCourseIds(enrolledRes.data.data.map((c: Course) => c._id));
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      setLoadError(true);
      message.error('Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClick = (course: Course) => {
    setSelectedCourse(course);
    setShowEnrollmentConfirm(true);
  };

  const handleConfirmEnroll = async () => {
    if (selectedCourse && !enrolling) {
      setEnrolling(true);
      try {
        await axios.post(`${API_URL}/api/courses/${selectedCourse._id}/enroll`);
        message.success('Enrolled successfully!');
        const enrolledRes = await axios.get<{ success: boolean; data: Course[] }>(`${API_URL}/api/courses/enrolled`);
        setEnrolledCourseIds(enrolledRes.data.data.map((c: Course) => c._id));
        setShowEnrollmentConfirm(false);
        setSelectedCourse(null);
      } catch (error: any) {
        console.error('Error enrolling:', error);
        console.error('Backend Error Response:', error.response);
        message.error(error.response?.data?.message || 'Error enrolling in course');
      } finally {
        setEnrolling(false);
      }
    }
  };

  const handleCancelEnroll = () => {
    if (enrolling) return;
    setShowEnrollmentConfirm(false);
    setSelectedCourse(null);
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['admin', 'learner']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-100 to-pink-50 dark:from-gray-900 dark:to-gray-800">
        <nav aria-label="Main" className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center h-auto md:h-16 py-4 md:py-0">
              <div className="flex items-center mb-4 md:mb-0">
                <span className="text-2xl font-display font-bold bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  Learning Platform
                </span>
              </div>
              <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-4">
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                  Welcome, {user?.name}
                </span>
                {user?.role === 'admin' && (
                  <button
                    className="w-full md:w-auto px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold shadow hover:from-blue-600 hover:to-purple-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
                    onClick={() => router.push('/admin/dashboard')}
                  >
                    Switch to Admin Dashboard
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full md:w-auto px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold shadow hover:from-pink-600 hover:to-purple-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 py-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-8 sm:mb-10 text-center drop-shadow">All Courses</h1>
          {loadError && allCourses.length === 0 && (
            <div
              role="alert"
              className="max-w-md mx-auto text-center rounded-2xl bg-white/90 dark:bg-gray-900/80 shadow-xl p-8"
            >
              <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                We could not load your courses
              </p>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Please check your connection and try again.
              </p>
              <Button
                type="primary"
                onClick={() => {
                  setLoading(true);
                  fetchCourses();
                }}
              >
                Try again
              </Button>
            </div>
          )}
          {!loadError && allCourses.length === 0 && (
            <div
              role="status"
              className="max-w-md mx-auto text-center rounded-2xl bg-white/90 dark:bg-gray-900/80 shadow-xl p-8"
            >
              <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No courses yet
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {user?.role === 'admin'
                  ? 'Courses you create will show up here.'
                  : 'New courses will appear here as soon as they are published. Check back soon.'}
              </p>
            </div>
          )}
          <Row gutter={[16, 24]} justify="center">
            {allCourses.map((course) => (
              <Col xs={24} sm={24} md={12} lg={8} key={course._id} className="mb-6">
                <Card
                  className="rounded-2xl shadow-xl hover:shadow-2xl transition-all border-0 bg-white/90 dark:bg-gray-900/80 h-full flex flex-col justify-between"
                  title={<span className="font-semibold text-lg text-blue-700 dark:text-blue-300 truncate block">{course.title}</span>}
                  extra={
                    enrolledCourseIds.includes(course._id) ? (
                      <Button
                        type="primary"
                        icon={<ArrowRightOutlined />}
                        className="bg-gradient-to-r from-blue-500 to-purple-500 border-0 font-semibold rounded-lg shadow hover:from-blue-600 hover:to-purple-600 transition"
                        onClick={() => router.push(`/courses/${course._id}/learn`)}
                      >
                        Continue
                      </Button>
                    ) : (
                      user?.role === 'learner' && (
                      <Button
                        type="primary"
                        className="bg-gradient-to-r from-pink-500 to-purple-500 border-0 font-semibold rounded-lg shadow hover:from-pink-600 hover:to-purple-600 transition"
                        onClick={() => handleJoinClick(course)}
                      >
                        Join
                      </Button>
                      )
                    )
                  }
                  style={{ minHeight: 220 }}
                  bodyStyle={{ padding: 20 }}
                >
                  <p className="text-gray-700 dark:text-gray-300 mb-4 min-h-[60px] text-base sm:text-sm md:text-base">{course.description}</p>
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                      Price: <span className="font-bold text-pink-600 dark:text-pink-400">{formatPrice(course.price)}</span>
                    </span>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </main>
      </div>
      {showEnrollmentConfirm && (
        <Modal
          open={showEnrollmentConfirm}
          onCancel={handleCancelEnroll}
          maskClosable={!enrolling}
          keyboard={!enrolling}
          title="Confirm Enrollment"
          footer={[
            <Button key="back" onClick={handleCancelEnroll} disabled={enrolling}>
              Cancel
            </Button>,
            <Button
              key="submit"
              type="primary"
              onClick={handleConfirmEnroll}
              loading={enrolling}
              className="bg-gradient-to-r from-blue-500 to-purple-500 border-0 font-semibold rounded-lg shadow hover:from-blue-600 hover:to-purple-600 transition"
            >
              {selectedCourse?.price === 0 ? 'Enroll for Free' : `Pay ₹${selectedCourse?.price}`}
            </Button>,
          ]}
        >
          {selectedCourse && (
            <div>
              <Title level={4}>{selectedCourse.title}</Title>
              <p>Are you sure you want to enroll in this course?</p>
              {selectedCourse.price > 0 && (
                <p>Price: {formatPrice(selectedCourse.price)}</p>
              )}
            </div>
          )}
        </Modal>
      )}
    </ProtectedRoute>
  );
};

export default Dashboard;