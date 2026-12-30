import React, { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Tab, Table, Tabs, Modal } from 'react-bootstrap';
import {
  FaCalendarCheck,
  FaChalkboardTeacher,
  FaDumbbell,
  FaRupeeSign,
  FaShieldAlt,
  FaShoppingBag,
  FaSyncAlt,
  FaUsers,
  FaChartBar,
  FaEdit,
  FaTrash,
  FaTimes,
  FaCheck,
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

  // Modal states
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showTrainerModal, setShowTrainerModal] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [editingTrainer, setEditingTrainer] = useState<TrainerDTO | null>(null);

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
      setShowServiceModal(false);
      toast.success('✅ Service created successfully');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await servicesApi.remove(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      toast.success('✅ Service deleted');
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
      setShowTrainerModal(false);
      toast.success('✅ Trainer added successfully');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleBookingStatus = async (id: string, status: BookingStatus) => {
    try {
      await bookingsApi.updateStatus(id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      toast.success(`✅ Booking marked ${status}`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      await adminApi.updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      toast.success(`✅ Order marked ${status}`);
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
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5>Manage Equipment & Services</h5>
                <Button variant="danger" onClick={() => { setShowServiceModal(true); setEditingService(null); }} className="d-inline-flex align-items-center gap-2">
                  <FaDumbbell /> Add Service
                </Button>
              </div>

              <Modal show={showServiceModal} onHide={() => setShowServiceModal(false)} backdrop="static" centered>
                <Modal.Header closeButton>
                  <Modal.Title>{editingService ? 'Edit Service' : 'Add New Service'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <Form onSubmit={handleCreateService}>
                    <Form.Group className="mb-3">
                      <Form.Label>Service Title</Form.Label>
                      <Form.Control
                        placeholder="e.g., Dumbbell Set"
                        value={newService.title}
                        onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Category</Form.Label>
                      <Form.Select
                        value={newService.category}
                        onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                      >
                        <option>Machines</option>
                        <option>Free Weights</option>
                        <option>Accessories</option>
                        <option>Cardio</option>
                        <option>Benches</option>
                      </Form.Select>
                    </Form.Group>

                    <Row className="g-2">
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Price (₹)</Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="2499"
                            value={newService.price}
                            onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Stock</Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="10"
                            value={newService.stock}
                            onChange={(e) => setNewService({ ...newService, stock: e.target.value })}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Description</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        placeholder="Enter service description..."
                        value={newService.description}
                        onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                        required
                      />
                    </Form.Group>
                  </Form>
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="secondary" onClick={() => setShowServiceModal(false)}>
                    Cancel
                  </Button>
                  <Button variant="danger" onClick={handleCreateService}>
                    {editingService ? 'Update Service' : 'Create Service'}
                  </Button>
                </Modal.Footer>
              </Modal>

              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.title}</strong></td>
                      <td><Badge bg="info">{s.category}</Badge></td>
                      <td><strong>₹{s.price}</strong></td>
                      <td>{s.stock > 5 ? <Badge bg="success">{s.stock}</Badge> : <Badge bg="warning">{s.stock}</Badge>}</td>
                      <td>
                        <Button size="sm" variant="outline-warning" className="me-2">
                          <FaEdit /> Edit
                        </Button>
                        <Button size="sm" variant="outline-danger" onClick={() => handleDeleteService(s.id)}>
                          <FaTrash /> Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Tab>

            <Tab eventKey="trainers" title={<span className="d-inline-flex align-items-center gap-2"><FaChalkboardTeacher /> Trainers ({trainers.length})</span>}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5>Manage Trainers</h5>
                <Button variant="danger" onClick={() => { setShowTrainerModal(true); setEditingTrainer(null); }} className="d-inline-flex align-items-center gap-2">
                  <FaChalkboardTeacher /> Add Trainer
                </Button>
              </div>

              <Modal show={showTrainerModal} onHide={() => setShowTrainerModal(false)} backdrop="static" centered>
                <Modal.Header closeButton>
                  <Modal.Title>{editingTrainer ? 'Edit Trainer' : 'Add New Trainer'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <Form onSubmit={handleCreateTrainer}>
                    <Form.Group className="mb-3">
                      <Form.Label>Trainer Name</Form.Label>
                      <Form.Control
                        placeholder="e.g., John Doe"
                        value={newTrainer.name}
                        onChange={(e) => setNewTrainer({ ...newTrainer, name: e.target.value })}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Specialty</Form.Label>
                      <Form.Control
                        placeholder="e.g., Strength Training, Cardio, Yoga"
                        value={newTrainer.specialty}
                        onChange={(e) => setNewTrainer({ ...newTrainer, specialty: e.target.value })}
                        required
                      />
                    </Form.Group>

                    <Row className="g-2">
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Years of Experience</Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="3"
                            value={newTrainer.experienceYears}
                            onChange={(e) => setNewTrainer({ ...newTrainer, experienceYears: e.target.value })}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Hourly Rate (₹)</Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="70"
                            value={newTrainer.hourlyRate}
                            onChange={(e) => setNewTrainer({ ...newTrainer, hourlyRate: e.target.value })}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Form>
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="secondary" onClick={() => setShowTrainerModal(false)}>
                    Cancel
                  </Button>
                  <Button variant="danger" onClick={handleCreateTrainer}>
                    {editingTrainer ? 'Update Trainer' : 'Add Trainer'}
                  </Button>
                </Modal.Footer>
              </Modal>

              <Table responsive variant="dark" striped hover>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Specialty</th>
                    <th>Experience</th>
                    <th>Hourly Rate</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trainers.map((t) => (
                    <tr key={t.id}>
                      <td><strong>{t.name}</strong></td>
                      <td>{t.specialty}</td>
                      <td><Badge bg="primary">{t.experienceYears} yrs</Badge></td>
                      <td><strong>₹{t.hourlyRate}/hr</strong></td>
                      <td>
                        <Badge bg={t.rating >= 4.5 ? 'success' : 'info'}>
                          ⭐ {t.rating}
                        </Badge>
                      </td>
                      <td>
                        <Button size="sm" variant="outline-warning" className="me-2">
                          <FaEdit /> Edit
                        </Button>
                        <Button size="sm" variant="outline-danger">
                          <FaTrash /> Delete
                        </Button>
                      </td>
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
