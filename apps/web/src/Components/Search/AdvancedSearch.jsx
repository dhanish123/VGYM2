import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaFilter, FaTimes, FaStar, FaClock, FaUser, FaDumbbell, FaMapMarkerAlt, FaSort } from 'react-icons/fa';
import './AdvancedSearch.scss';
import bg from "../../images/bg2.jpg";
import Navbarr from "../Navbar/Navbar";
import Preloader from '../Loading/Preloader';

const AdvancedSearch = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('all'); 
  const [filters, setFilters] = useState({
    category: '',
    rating: '',
    priceRange: '',
    availability: '',
    location: '',
    experience: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const searchTimeoutRef = useRef(null);

  const mockData = {
    coaches: [
      {
        id: 1,
        name: 'Sarah Johnson',
        specialty: 'Strength Training',
        experience: '5 years',
        rating: 4.8,
        hourlyRate: 75,
        location: 'Main Gym',
        availability: ['Monday', 'Wednesday', 'Friday'],
        image: '/images/trainer1.jpg',
        certifications: ['NASM', 'ACE'],
        bio: 'Certified personal trainer specializing in strength training and muscle building.'
      },
      {
        id: 2,
        name: 'Mike Chen',
        specialty: 'Cardio & HIIT',
        experience: '3 years',
        rating: 4.6,
        hourlyRate: 65,
        location: 'Cardio Zone',
        availability: ['Tuesday', 'Thursday', 'Saturday'],
        image: '/images/trainer2.jpg',
        certifications: ['ISSA'],
        bio: 'HIIT specialist helping clients achieve their cardio fitness goals.'
      },
      {
        id: 3,
        name: 'Emma Davis',
        specialty: 'Yoga & Flexibility',
        experience: '7 years',
        rating: 4.9,
        hourlyRate: 80,
        location: 'Yoga Studio',
        availability: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
        image: '/images/trainer3.jpg',
        certifications: ['RYT-200', 'Yoga Alliance'],
        bio: 'Experienced yoga instructor focusing on flexibility and mindfulness.'
      }
    ],
    classes: [
      {
        id: 1,
        name: 'Power Yoga',
        category: 'Yoga',
        trainer: 'Emma Davis',
        duration: '60 min',
        difficulty: 'Intermediate',
        rating: 4.7,
        price: 25,
        location: 'Yoga Studio',
        schedule: ['Monday 9:00 AM', 'Wednesday 6:00 PM'],
        description: 'Dynamic yoga class combining strength and flexibility.'
      },
      {
        id: 2,
        name: 'HIIT Cardio',
        category: 'Cardio',
        trainer: 'Mike Chen',
        duration: '45 min',
        difficulty: 'Advanced',
        rating: 4.5,
        price: 20,
        location: 'Cardio Zone',
        schedule: ['Tuesday 7:00 AM', 'Thursday 6:30 PM'],
        description: 'High-intensity interval training for maximum calorie burn.'
      },
      {
        id: 3,
        name: 'Strength Training',
        category: 'Strength',
        trainer: 'Sarah Johnson',
        duration: '75 min',
        difficulty: 'All Levels',
        rating: 4.8,
        price: 30,
        location: 'Weight Room',
        schedule: ['Monday 5:00 PM', 'Friday 7:00 AM'],
        description: 'Comprehensive strength training for all fitness levels.'
      }
    ],
    services: [
      {
        id: 1,
        name: 'Nutrition Consultation',
        category: 'Wellness',
        provider: 'Dr. Lisa Wilson',
        duration: '60 min',
        rating: 4.9,
        price: 100,
        location: 'Wellness Center',
        description: 'Personalized nutrition planning and dietary advice.'
      },
      {
        id: 2,
        name: 'Massage Therapy',
        category: 'Recovery',
        provider: 'John Smith',
        duration: '90 min',
        rating: 4.7,
        price: 120,
        location: 'Spa Area',
        description: 'Therapeutic massage for muscle recovery and relaxation.'
      },
      {
        id: 3,
        name: 'Fitness Assessment',
        category: 'Assessment',
        provider: 'Sarah Johnson',
        duration: '45 min',
        rating: 4.6,
        price: 50,
        location: 'Assessment Room',
        description: 'Comprehensive fitness evaluation and goal setting.'
      }
    ]
  };

  const searchCategories = [
    { value: 'all', label: 'All', icon: FaSearch },
    { value: 'coaches', label: 'Coaches', icon: FaUser },
    { value: 'classes', label: 'Classes', icon: FaDumbbell },
    { value: 'services', label: 'Services', icon: FaClock }
  ];

  const filterOptions = {
    category: {
      coaches: ['Strength Training', 'Cardio & HIIT', 'Yoga & Flexibility', 'Nutrition', 'Recovery'],
      classes: ['Yoga', 'Cardio', 'Strength', 'Pilates', 'Spinning'],
      services: ['Wellness', 'Recovery', 'Assessment', 'Consultation']
    },
    rating: ['4.5+', '4.0+', '3.5+', 'Any'],
    priceRange: ['$0-25', '$25-50', '$50-100', '$100+'],
    availability: ['Morning', 'Afternoon', 'Evening', 'Weekend'],
    experience: ['1-2 years', '3-5 years', '5+ years']
  };

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'rating', label: 'Rating' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'name', label: 'Name A-Z' }
  ];

  useEffect(() => {
    if (searchQuery.trim()) {

      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      searchTimeoutRef.current = setTimeout(() => {
        performSearch();
      }, 300);
    } else {
      setResults([]);
      setHasSearched(false);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, searchType, filters, sortBy]);

  const performSearch = async () => {
    setLoading(true);
    setHasSearched(true);

    try {

      await new Promise(resolve => setTimeout(resolve, 500));

      let searchResults = [];

      if (searchType === 'all' || searchType === 'coaches') {
        searchResults.push(...mockData.coaches.map(item => ({ ...item, type: 'coach' })));
      }
      if (searchType === 'all' || searchType === 'classes') {
        searchResults.push(...mockData.classes.map(item => ({ ...item, type: 'class' })));
      }
      if (searchType === 'all' || searchType === 'services') {
        searchResults.push(...mockData.services.map(item => ({ ...item, type: 'service' })));
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        searchResults = searchResults.filter(item =>
          item.name.toLowerCase().includes(query) ||
          item.specialty?.toLowerCase().includes(query) ||
          item.category?.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.trainer?.toLowerCase().includes(query) ||
          item.provider?.toLowerCase().includes(query)
        );
      }

      searchResults = applyFilters(searchResults);

      searchResults = applySorting(searchResults);

      setResults(searchResults);
    } catch (error) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (data) => {
    return data.filter(item => {

      if (filters.category && item.category !== filters.category && item.specialty !== filters.category) {
        return false;
      }

      if (filters.rating && filters.rating !== 'Any') {
        const minRating = parseFloat(filters.rating.replace('+', ''));
        if (item.rating < minRating) {
          return false;
        }
      }

      if (filters.priceRange) {
        const [min, max] = filters.priceRange.replace('$', '').split('-').map(p =>
          p === '+' ? Infinity : parseInt(p)
        );
        if (item.price < min || (max !== Infinity && item.price > max)) {
          return false;
        }
      }

      if (filters.availability) {
        const hasAvailability = item.availability?.some(avail =>
          avail.toLowerCase().includes(filters.availability.toLowerCase())
        );
        if (!hasAvailability) {
          return false;
        }
      }

      if (filters.experience && item.experience) {
        const itemExp = parseInt(item.experience);
        const filterExp = filters.experience.includes('5+') ? 5 :
          filters.experience.includes('3-5') ? 3 : 1;
        if (itemExp < filterExp) {
          return false;
        }
      }

      return true;
    });
  };

  const applySorting = (data) => {
    return [...data].sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'price_low':
          return a.price - b.price;
        case 'price_high':
          return b.price - a.price;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0; 
      }
    });
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      rating: '',
      priceRange: '',
      availability: '',
      location: '',
      experience: ''
    });
  };

  const getResultIcon = (type) => {
    switch (type) {
      case 'coach':
        return <FaUser className="result-icon coach" />;
      case 'class':
        return <FaDumbbell className="result-icon class" />;
      case 'service':
        return <FaClock className="result-icon service" />;
      default:
        return <FaSearch className="result-icon" />;
    }
  };

  const renderResultCard = (item) => {
    return (
      <div key={`${item.type}-${item.id}`} className="result-card">
        <div className="result-header">
          <div className="result-icon-wrapper">
            {getResultIcon(item.type)}
          </div>
          <div className="result-info">
            <h3>{item.name}</h3>
            <p className="result-category">
              {item.specialty || item.category} • {item.trainer || item.provider}
            </p>
            <div className="result-meta">
              <span className="rating">
                <FaStar /> {item.rating}
              </span>
              <span className="price">${item.price}</span>
              <span className="duration">{item.duration}</span>
            </div>
          </div>
        </div>

        <div className="result-details">
          <p className="description">{item.description}</p>
          <div className="result-tags">
            {item.location && (
              <span className="tag location">
                <FaMapMarkerAlt /> {item.location}
              </span>
            )}
            {item.difficulty && (
              <span className="tag difficulty">{item.difficulty}</span>
            )}
            {item.certifications && (
              <span className="tag certifications">{item.certifications.join(', ')}</span>
            )}
          </div>
        </div>

        <div className="result-actions">
          <button className="btn-primary">View Details</button>
          <button className="btn-secondary" onClick={() => navigate('/checkout')}>Book Now</button>
        </div>
      </div>
    );
  };

  return (
    <>
      <Navbarr />
      <div className="advanced-search-page">
        <div className="container">
          <div className="search-header">
            <h1>Advanced Search</h1>
            <p>Find exactly what you're looking for with our advanced filters</p>
          </div>

          <div className="search-content">
            <div className="search-filters">
              <div className="filter-section">
                <h3>Search Filters</h3>
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
            </div>

            <div className="search-results">
              <h3>Search Results</h3>
              {loading ? (
                <Preloader />
              ) : (
                <div className="results-grid">
                  {results.map((item) => (
                    <div key={item.id} className="result-item">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdvancedSearch;
