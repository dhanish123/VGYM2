import React, { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Tab, Table, Tabs } from 'react-bootstrap';
import { FaCalendarCheck, FaSave, FaShoppingBag, FaUserCircle, FaSignOutAlt } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbarr from '../Navbar/Navbar';
import bgBanner from '../../images/bg2.jpg';
import '../../styles/portal.scss';
import { authApi } from '../../api/authApi';
import { bookingsApi, BookingDTO } from '../../api/bookingsApi';
import { paymentsApi, OrderDTO } from '../../api/paymentsApi';
import { selectCurrentUser, updateUserProfile, logoutUser } from '../../store/slices/userSlice';

const AccountPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUser);

  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [profile, setProfile] = useState({
    firstName: currentUser?.firstName || '',
    lastName: currentUser?.lastName || '',
    phone: currentUser?.phone || '',
  });

  useEffect(() => {
    Promise.all([bookingsApi.getMy(), paymentsApi.getMyOrders()])
      .then(([bks, ords]) => {
        setBookings(bks);
        setOrders(ords);
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await authApi.updateMe(profile);
      dispatch(updateUserProfile(updated));
      toast.success('Profile updated');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleCancelBooking = async (id: string) => {
    try {
      await bookingsApi.cancel(id);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: 'CANCELLED' } : b))
      );
      toast.success('Booking cancelled');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      toast.success('Logged out successfully!');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error('Logout failed. Please try again.');
    }
  };

  return (
    <>
      <Navbarr />
      <section
        className="vgym-portal-page overlay-gradient bg-fixed bg-cover"
        style={{ backgroundImage: `url(${bgBanner})` }}
      >
        <Container>
          <div className="portal-header">
            <div>
              <h2 className="portal-title">
                <FaUserCircle />
                <span>My Account</span>
              </h2>
              <p className="portal-subtitle">
                Manage your profile, training sessions, and equipment orders
              </p>
            </div>
            <Button variant="danger" onClick={handleLogout} className="d-inline-flex align-items-center gap-2">
              <FaSignOutAlt />
              <span>Logout</span>
            </Button>
          </div>
          <Tabs defaultActiveKey="profile" className="mb-3" variant="pills">
            <Tab eventKey="profile" title={<span className="d-inline-flex align-items-center gap-2"><FaUserCircle /> Profile</span>}>
              <Card text="light" className="kpi-card">
                <Card.Body>
                  <Form onSubmit={handleSaveProfile}>
                    <Row className="g-3">
                      <Col md={4}>
                        <Form.Label>First Name</Form.Label>
                        <Form.Control
                          value={profile.firstName}
                          onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={4}>
                        <Form.Label>Last Name</Form.Label>
                        <Form.Control
                          value={profile.lastName}
                          onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={4}>
                        <Form.Label>Phone</Form.Label>
                        <Form.Control
                          value={profile.phone}
                          onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        />
                      </Col>
                    </Row>
                    <Button type="submit" variant="danger" className="mt-3 d-inline-flex align-items-center gap-2">
                      <FaSave />
                      <span>Save Changes</span>
                    </Button>
                  </Form>
                </Card.Body>
              </Card>
            </Tab>

            <Tab eventKey="bookings" title={<span className="d-inline-flex align-items-center gap-2"><FaCalendarCheck /> My Bookings ({bookings.length})</span>}>
              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Session</th>
                    <th>Trainer</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td>{b.sessionType}</td>
                      <td>{b.trainerName}</td>
                      <td>{new Date(b.startTime).toLocaleString()}</td>
                      <td><Badge bg="info">{b.status}</Badge></td>
                      <td>
                        {b.status === 'PENDING' && (
                          <Button size="sm" variant="outline-danger" onClick={() => handleCancelBooking(b.id)}>
                            Cancel
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>

            <Tab eventKey="orders" title={<span className="d-inline-flex align-items-center gap-2"><FaShoppingBag /> My Orders ({orders.length})</span>}>
              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.orderNumber}</td>
                      <td>{o.items.map((i) => `${i.title} (x${i.quantity})`).join(', ')}</td>
                      <td>₹{o.totalAmount}</td>
                      <td><Badge bg={o.status === 'PAID' ? 'success' : 'secondary'}>{o.status}</Badge></td>
                      <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>
          </Tabs>
        </Container>
      </section>
    </>
  );
};

export default AccountPage;
