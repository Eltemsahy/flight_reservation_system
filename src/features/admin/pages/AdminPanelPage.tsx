import { useState, useEffect, type ChangeEvent, type FormEvent } from 'react';
import { Tab, Tabs, Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { listAdminResource, createAdminResource, updateAdminResource, deleteAdminResource, createAdminUser } from '../api/adminApi';
import 'bootstrap/dist/css/bootstrap.min.css';
import Navbar from '../../../shared/components/Navbar';
import Pagination from '../../../shared/components/Pagination';
import { ADMIN_PAGE_SIZE } from '../../../shared/constants/pagination';
import { entityConfig } from '../config/entityConfig';
import { getErrorMessage } from '../../../shared/api/client';
import type { AdminEntityKey, AdminResource } from '../../../types';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState<AdminEntityKey>('countries');
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState<AdminResource>({});
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [items, setItems] = useState<AdminResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchItems = async () => {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, string | number> = {
          limit: ADMIN_PAGE_SIZE + 1,
          offset: page * ADMIN_PAGE_SIZE,
        };
        if (activeTab === 'users' && searchTerm) {
          params.or = `(username.ilike.*${searchTerm}*,email.ilike.*${searchTerm}*)`;
        }
        const response = await listAdminResource(entityConfig[activeTab].endpoint, params);
        if (!isCurrentRequest) return;
        setItems(response.data.slice(0, ADMIN_PAGE_SIZE));
        setHasNextPage(response.data.length > ADMIN_PAGE_SIZE);
      } catch (err) {
        if (!isCurrentRequest) return;
        setItems([]);
        setHasNextPage(false);
        setError(`Failed to fetch ${activeTab}: ${getErrorMessage(err, 'Unknown error')}`);
      } finally {
        if (isCurrentRequest) setLoading(false);
      }
    };

    fetchItems();
    return () => {
      isCurrentRequest = false;
    };
  }, [activeTab, searchTerm, page, reloadKey]);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.currentTarget;
    let newValue: string | boolean = value;
    if (e.currentTarget instanceof HTMLInputElement && type === 'checkbox') {
      newValue = e.currentTarget.checked;
    }
    // Convert datetime-local to ISO string with seconds
    else if (type === 'datetime-local' && value) {
      // value is "YYYY-MM-DDTHH:mm"
      newValue = value.length === 16 ? value + ':00' : value;
    }
    setFormData({
      ...formData,
      [name]: newValue
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Remove empty fields and convert types as needed
    const config = entityConfig[activeTab];
    const dataToSend: Record<string, unknown> = {};
    for (const field of config.fields) {
      if (formData[field] !== undefined && formData[field] !== '') {
        let value = formData[field];
        
        // Type conversion based on entity and field
        if (activeTab === 'flights') {
          if (['total_seats', 'airline_id', 'days_of_operation'].includes(field)) {
            const parsedValue = parseInt(String(value), 10);
            if (Number.isNaN(parsedValue)) {
              setError(`Invalid number for ${field}`);
              return;
            }
            value = parsedValue;
          }
        } else if (activeTab === 'airports') {
          if (field === 'number_of_terminals') {
            const parsedValue = parseInt(String(value), 10);
            if (Number.isNaN(parsedValue)) {
              setError(`Invalid number for ${field}`);
              return;
            }
            value = parsedValue;
          }
        } else if (activeTab === 'airlines') {
          if (field === 'year_founded') {
            const parsedValue = parseInt(String(value), 10);
            if (Number.isNaN(parsedValue)) {
              setError(`Invalid number for ${field}`);
              return;
            }
            value = parsedValue;
          }
        } else if (activeTab === 'promotions') {
          if (['discount_percentage', 'min_purchase', 'max_discount', 'usage_limit'].includes(field)) {
            const parsedValue = parseFloat(String(value));
            if (Number.isNaN(parsedValue)) {
              setError(`Invalid number for ${field}`);
              return;
            }
            value = parsedValue;
          }
        } else if (activeTab === 'passengers') {
          if (field === 'is_vip') {
            value = Boolean(value);
          }
        } else if (activeTab === 'countries') {
          if (field === 'is_schengen_zone_member') {
            value = Boolean(value);
          }
        }
        
        // Convert string "true"/"false" to boolean for checkboxes
        if (typeof value === 'string' && (value === 'true' || value === 'false')) {
          value = value === 'true';
        }
        
        dataToSend[field] = value;
      }
    }
    try {
      // Use correct identifier for PUT/DELETE
      const identifierField = activeTab === 'countries' || activeTab === 'airports'
        ? 'code'
        : activeTab === 'promotions'
          ? 'promo_id'
          : 'id';
      const identifier = modalData[identifierField];
      if (activeTab === 'users' && !identifier) {
        await createAdminUser({
          username: dataToSend.username,
          email: dataToSend.email,
          password: formData.password,
          role: dataToSend.role || 'User',
        });
        setSuccess('User created successfully');
      } else if (typeof identifier === 'string' || typeof identifier === 'number') {
        if (activeTab === 'users') delete dataToSend.password;
        await updateAdminResource(entityConfig[activeTab].endpoint, identifierField, identifier, dataToSend);
        setSuccess(`${activeTab.slice(0, -1)} updated successfully`);
      } else {
        await createAdminResource(entityConfig[activeTab].endpoint, dataToSend);
        setSuccess(`${activeTab.slice(0, -1)} created successfully`);
      }
      setReloadKey((currentKey) => currentKey + 1);
      setShowModal(false);
    } catch (err) {
        setError(`Operation failed: ${getErrorMessage(err, 'Unknown error')}`);
      }
  };
  


  const handleEdit = (item: AdminResource) => {
    setModalData(item);
    setFormData(item);
    setShowModal(true);
  };

  const handleDelete = async (item: AdminResource) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        const identifierField = activeTab === 'countries' || activeTab === 'airports'
          ? 'code'
          : activeTab === 'promotions'
            ? 'promo_id'
            : 'id';
        const identifier = item[identifierField];
        if (typeof identifier !== 'string' && typeof identifier !== 'number') {
          throw new Error(`Missing identifier for ${activeTab}`);
        }
        await deleteAdminResource(entityConfig[activeTab].endpoint, identifierField, identifier);
        setSuccess(`${activeTab.slice(0, -1)} deleted successfully`);
        setReloadKey((currentKey) => currentKey + 1);
      } catch (err) {
        setError(`Delete failed: ${getErrorMessage(err, 'Unknown error')}`);
      }
    }
  };

  const handleAddNew = () => {
    setModalData({});
    setFormData({});
    setShowModal(true);
  };

  const renderTable = () => {
    if (loading) return <p>Loading {activeTab}...</p>;
    if (!items.length) return <p>No {activeTab} found</p>;

    return (
      <Table striped bordered hover>
        <thead>
          <tr>
            {activeTab === 'airlines' && <th>ID</th>}
            {entityConfig[activeTab].fields.map(field => (
              <th key={field}>{field.replace('_', ' ')}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
          <tr key={String(item.id ?? item.code ?? item.promo_id)}>
              {activeTab === 'airlines' && <td>{String(item.id ?? '')}</td>}
              {entityConfig[activeTab].fields.map(field => (
                <td key={field}>
                  {typeof item[field] === 'boolean'
                    ? (item[field] ? 'Yes' : 'No')
                    : (field.endsWith('_time') || field.endsWith('_date')) && item[field]
                      ? new Date(String(item[field])).toLocaleString()
                      : String(item[field] ?? '')}
                </td>
              ))}
              <td>
                <Button variant="primary" size="sm" onClick={() => handleEdit(item)}>
                  Edit
                </Button>{' '}
                <Button variant="danger" size="sm" onClick={() => handleDelete(item)}>
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    );
  };

  const renderModal = () => {
    const config = entityConfig[activeTab];
    
    return (
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{modalData.id ? 'Edit' : 'Add New'} {activeTab.slice(0, -1)}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {config.fields.map(field => (
              <Form.Group key={field} className="mb-3">
                <Form.Label>
                  {field.replace('_', ' ')}
                  {config.required.includes(field) && <span className="text-danger">*</span>}
                </Form.Label>
                {field === 'is_schengen_zone_member' || field === 'is_vip' || field === 'is_active' ? (
                  <Form.Check
                    type="checkbox"
                    name={field}
                    checked={Boolean(formData[field])}
                    onChange={handleInputChange}
                  />
                ) : field === 'role' ? (
                  <Form.Select
                    name="role"
                    value={String(formData.role || 'User')}
                    onChange={handleInputChange}
                    required={config.required.includes(field)}
                  >
                    <option value="User">User</option>
                    <option value="Admin">Admin</option>
                  </Form.Select>
                ) : field === 'password' ? (
                  <Form.Control
                    type="password"
                    name="password"
                    value={String(formData[field] || '')}
                    onChange={handleInputChange}
                    required={!modalData.id && config.required.includes(field)}
                  />
                ) : field.endsWith('_time') || field.endsWith('_date') ? (
                  <Form.Control
                    type="datetime-local"
                    name={field}
                    value={formData[field] ? new Date(String(formData[field])).toISOString().slice(0, 16) : ''}
                    onChange={handleInputChange}
                    required={config.required.includes(field)}
                  />
                ) : (
                  <Form.Control
                    type="text"
                    name={field}
                    value={String(formData[field] || '')}
                    onChange={handleInputChange}
                    required={config.required.includes(field)}
                  />
                )}
              </Form.Group>
            ))}
            {activeTab === 'users' && !modalData.id && (
              <Form.Group className="mb-3">
                <Form.Label>Password <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={String(formData.password || '')}
                  onChange={handleInputChange}
                  minLength={8}
                  required
                />
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Close
            </Button>
            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    );
  };

  return (
    <div className="container mt-4">
      <Navbar />
      <h2>Admin Panel</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Tabs
        activeKey={activeTab}
        onSelect={(key) => {
          if (!key || !Object.hasOwn(entityConfig, key)) return;
          setActiveTab(key as AdminEntityKey);
          setPage(0);
          if (key !== 'users') setSearchTerm('');
        }}
        className="mb-3"
      >
        <Tab eventKey="countries" title="Countries">
          <Button variant="success" onClick={handleAddNew} className="mb-3">
            Add Country
          </Button>
          {renderTable()}
        </Tab>
        <Tab eventKey="airports" title="Airports">
          <Button variant="success" onClick={handleAddNew} className="mb-3">
            Add Airport
          </Button>
          {renderTable()}
        </Tab>
        <Tab eventKey="airlines" title="Airlines">
          <Button variant="success" onClick={handleAddNew} className="mb-3">
            Add Airline
          </Button>
          {renderTable()}
        </Tab>
        <Tab eventKey="flights" title="Flights">
          <Button variant="success" onClick={handleAddNew} className="mb-3">
            Add Flight
          </Button>
          {renderTable()}
        </Tab>
        <Tab eventKey="passengers" title="Passengers">
          <Button variant="success" onClick={handleAddNew} className="mb-3">
            Add Passenger
          </Button>
          {renderTable()}
        </Tab>
        <Tab eventKey="users" title="Users">
          <Button variant="success" onClick={handleAddNew} className="mb-3">
            Add User
          </Button>
          <Form.Group className="mb-3" controlId="userSearch">
            <Form.Label>Search users</Form.Label>
            <Form.Control
              type="text"
              placeholder="Search by username or email"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0);
              }}
            />
          </Form.Group>
          {renderTable()}
        </Tab>
        <Tab eventKey="promotions" title="Promotions">
          <Button variant="success" onClick={handleAddNew} className="mb-3">
            Add Promotion
          </Button>
          {renderTable()}
        </Tab>
      </Tabs>

      {!loading && (items.length > 0 || page > 0) && (
        <Pagination
          page={page}
          hasPrevious={page > 0}
          hasNext={hasNextPage}
          onPrevious={() => setPage((currentPage) => currentPage - 1)}
          onNext={() => setPage((currentPage) => currentPage + 1)}
        />
      )}
      {renderModal()}
    </div>
  );
};

export default AdminPanel;