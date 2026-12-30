import React, { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Tab, Table, Tabs } from 'react-bootstrap';
import {
  FaCalendarCheck,
  FaChalkboardTeacher,
  FaDumbbell,
  FaRupeeSign,
  FaShieldAlt,
  FaShoppingBag,
  FaSyncAlt,
  FaUsers,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { BookingStatus, OrderStatus, TrainerDTO, UserDTO, UserRole } from '@vgym/shared';
import Navbarr from '../Navbar/Navbar';
import bgBanner from '../../images/bg2.jpg';
import '../../styles/portal.scss';
import { adminApi, AdminAnalyticsSummary, AdminOrderRow } from '../../api/adminApi';
import { servicesApi, ServiceItem } from '../../api/servicesApi';
import { trainersApi } from '../../api/trainersApi';
import { bookingsApi, BookingDTO } from '../../api/bookingsApi';

const AdminDashboard: React.FC = () => {
  const [summary, setSummary] = useState<AdminAnalyticsSummary | null>(null);
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [trainers, setTrainers] = useState<TrainerDTO[]>([]);
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [newService, setNewService] = useState({
    title: '',
    category: 'Machines',
    price: '',
    stock: '10',
    description: '',
  });

  const [newTrainer, setNewTrainer] = useState({
    name: '',
    specialty: '',
    experienceYears: '3',
    hourlyRate: '70',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sumData, usersData, svcData, trData, bkData, ordData] = await Promise.all([
        adminApi.getAnalyticsSummary(),
        adminApi.listUsers(),
        servicesApi.getAll(),
        trainersApi.getAll(),
        bookingsApi.getAll(),
        adminApi.listOrders(),
      ]);
      setSummary(sumData);
      setUsers(usersData.items);
      setServices(svcData);
      setTrainers(trData);
      setBookings(bkData);
      setOrders(ordData);
    } catch (err) {
      toast.error((err as Error)?.message || 'Failed to load admin dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRoleToggle = async (u: UserDTO) => {
    const nextRole: UserRole = u.role === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      const updated = await adminApi.updateUserRole(u.id, nextRole);
      setUsers((prev) => prev.map((item) => (item.id === u.id ? updated : item)));
      toast.success(`Updated ${u.email} role to ${nextRole}`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleStatusToggle = async (u: UserDTO) => {
    try {
      const updated = await adminApi.updateUserStatus(u.id, !u.isActive);
      setUsers((prev) => prev.map((item) => (item.id === u.id ? updated : item)));
      toast.success(`User ${updated.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await servicesApi.create({
        title: newService.title,
        category: newService.category,
        price: Number(newService.price),
        stock: Number(newService.stock),
        description: newService.description,
      });
      setServices((prev) => [...prev, created]);
      setNewService({ title: '', category: 'Machines', price: '', stock: '10', description: '' });
      toast.success('Service created');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await servicesApi.remove(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      toast.success('Service deactivated');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleCreateTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await trainersApi.create({
        name: newTrainer.name,
        specialty: newTrainer.specialty,
        experienceYears: Number(newTrainer.experienceYears),
        hourlyRate: Number(newTrainer.hourlyRate),
      });
      setTrainers((prev) => [...prev, created]);
      setNewTrainer({ name: '', specialty: '', experienceYears: '3', hourlyRate: '70' });
      toast.success('Trainer added');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleBookingStatus = async (id: string, status: BookingStatus) => {
    try {
      await bookingsApi.updateStatus(id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      toast.success(`Booking marked ${status}`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      await adminApi.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      toast.success(`Order marked ${status}`);
    } catch (err) {
      toast.error((err as Error).message);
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
                <FaShieldAlt />
                <span>VGym Admin Portal</span>
              </h2>
              <p className="portal-subtitle">
                Manage users, equipment & services, trainers, bookings, orders, and analytics
              </p>
            </div>
            <Button variant="outline-danger" onClick={loadAll} disabled={loading} className="d-inline-flex align-items-center gap-2">
              <FaSyncAlt />
              <span>Refresh Data</span>
            </Button>
          </div>

          {summary && (
            <Row className="g-3 mb-4">
              <Col md={3}>
                <Card text="light" className="kpi-card h-100">
                  <Card.Body>
                    <div className="kpi-icon"><FaUsers /></div>
                    <div className="small text-uppercase opacity-75">Total Users</div>
                    <div className="fs-2 fw-bold">{summary.totalUsers}</div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card text="light" className="kpi-card h-100">
                  <Card.Body>
                    <div className="kpi-icon"><FaDumbbell /></div>
                    <div className="small text-uppercase opacity-75">Active Services / Trainers</div>
                    <div className="fs-2 fw-bold">
                      {summary.activeServices} / {summary.activeTrainers}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card text="light" className="kpi-card h-100">
                  <Card.Body>
                    <div className="kpi-icon"><FaCalendarCheck /></div>
                    <div className="small text-uppercase opacity-75">Bookings (Pending)</div>
                    <div className="fs-2 fw-bold">
                      {summary.totalBookings} ({summary.pendingBookings})
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card text="light" className="kpi-card h-100">
                  <Card.Body>
                    <div className="kpi-icon"><FaRupeeSign /></div>
                    <div className="small text-uppercase opacity-75">Paid Revenue</div>
                    <div className="fs-2 fw-bold">₹{summary.totalRevenue.toLocaleString()}</div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}

          <Tabs defaultActiveKey="users" className="mb-3" variant="pills">
            <Tab eventKey="users" title={<span className="d-inline-flex align-items-center gap-2"><FaUsers /> Users ({users.length})</span>}>
              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.firstName} {u.lastName}</td>
                      <td>{u.email}</td>
                      <td>
                        <Badge bg={u.role === 'ADMIN' ? 'danger' : 'secondary'}>{u.role}</Badge>
                      </td>
                      <td>
                        <Badge bg={u.isActive ? 'success' : 'danger'}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="d-flex gap-2">
                        <Button size="sm" variant="outline-danger" onClick={() => handleRoleToggle(u)}>
                          Toggle Role
                        </Button>
                        <Button size="sm" variant="outline-light" onClick={() => handleStatusToggle(u)}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>

            <Tab eventKey="services" title={<span className="d-inline-flex align-items-center gap-2"><FaDumbbell /> Equipment & Services ({services.length})</span>}>
              <Card bg="dark" border="secondary" className="mb-3">
                <Card.Body>
                  <Form onSubmit={handleCreateService}>
                    <Row className="g-2">
                      <Col md={3}>
                        <Form.Control
                          placeholder="Title"
                          value={newService.title}
                          onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={2}>
                        <Form.Control
                          placeholder="Category"
                          value={newService.category}
                          onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={2}>
                        <Form.Control
                          type="number"
                          placeholder="Price"
                          value={newService.price}
                          onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={3}>
                        <Form.Control
                          placeholder="Description"
                          value={newService.description}
                          onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={2}>
                        <Button type="submit" variant="danger" className="w-100">
                          Add Service
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Card.Body>
              </Card>
              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td>{s.title}</td>
                      <td>{s.category}</td>
                      <td>₹{s.price}</td>
                      <td>{s.stock}</td>
                      <td>
                        <Button size="sm" variant="outline-danger" onClick={() => handleDeleteService(s.id)}>
                          Deactivate
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>

            <Tab eventKey="trainers" title={<span className="d-inline-flex align-items-center gap-2"><FaChalkboardTeacher /> Trainers ({trainers.length})</span>}>
              <Card bg="dark" border="secondary" className="mb-3">
                <Card.Body>
                  <Form onSubmit={handleCreateTrainer}>
                    <Row className="g-2">
                      <Col md={3}>
                        <Form.Control
                          placeholder="Trainer Name"
                          value={newTrainer.name}
                          onChange={(e) => setNewTrainer({ ...newTrainer, name: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={3}>
                        <Form.Control
                          placeholder="Specialty"
                          value={newTrainer.specialty}
                          onChange={(e) => setNewTrainer({ ...newTrainer, specialty: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={2}>
                        <Form.Control
                          type="number"
                          placeholder="Years"
                          value={newTrainer.experienceYears}
                          onChange={(e) => setNewTrainer({ ...newTrainer, experienceYears: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={2}>
                        <Form.Control
                          type="number"
                          placeholder="Hourly Rate"
                          value={newTrainer.hourlyRate}
                          onChange={(e) => setNewTrainer({ ...newTrainer, hourlyRate: e.target.value })}
                          required
                        />
                      </Col>
                      <Col md={2}>
                        <Button type="submit" variant="danger" className="w-100">
                          Add Trainer
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Card.Body>
              </Card>
              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Specialty</th>
                    <th>Experience</th>
                    <th>Hourly Rate</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {trainers.map((t) => (
                    <tr key={t.id}>
                      <td>{t.name}</td>
                      <td>{t.specialty}</td>
                      <td>{t.experienceYears} yrs</td>
                      <td>₹{t.hourlyRate}</td>
                      <td>{t.rating}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>

            <Tab eventKey="bookings" title={<span className="d-inline-flex align-items-center gap-2"><FaCalendarCheck /> Bookings ({bookings.length})</span>}>
              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Session</th>
                    <th>Trainer</th>
                    <th>Start</th>
                    <th>Status</th>
                    <th>Update</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td>{b.sessionType}</td>
                      <td>{b.trainerName}</td>
                      <td>{new Date(b.startTime).toLocaleString()}</td>
                      <td><Badge bg="info">{b.status}</Badge></td>
                      <td className="d-flex gap-2">
                        <Button size="sm" variant="outline-success" onClick={() => handleBookingStatus(b.id, 'CONFIRMED')}>
                          Confirm
                        </Button>
                        <Button size="sm" variant="outline-primary" onClick={() => handleBookingStatus(b.id, 'COMPLETED')}>
                          Complete
                        </Button>
                        <Button size="sm" variant="outline-danger" onClick={() => handleBookingStatus(b.id, 'CANCELLED')}>
                          Cancel
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>

            <Tab eventKey="orders" title={<span className="d-inline-flex align-items-center gap-2"><FaShoppingBag /> Orders ({orders.length})</span>}>
              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.orderNumber}</td>
                      <td>{o.customerName}</td>
                      <td>₹{o.totalAmount}</td>
                      <td>{o.paymentStatus}</td>
                      <td><Badge bg={o.status === 'PAID' ? 'success' : 'secondary'}>{o.status}</Badge></td>
                      <td>
                        <Form.Select
                          size="sm"
                          value={o.status}
                          onChange={(e) => handleOrderStatus(o.id, e.target.value as OrderStatus)}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="PAID">PAID</option>
                          <option value="FAILED">FAILED</option>
                          <option value="REFUNDED">REFUNDED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </Form.Select>
                      </td>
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

export default AdminDashboard;
