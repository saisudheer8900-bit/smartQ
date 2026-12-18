import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { formatAssetUrl } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import Select from '../../components/Select';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { Building2, MapPin, Phone, Stethoscope, Clock, ArrowRight } from 'lucide-react';

const FindHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchHospitals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/hospitals', {
        params: { search, city }
      });
      setHospitals(res.data.data || []);
    } catch {
      setHospitals([]);
    } finally {
      setLoading(false);
    }
  }, [search, city]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHospitals();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchHospitals]);

  const cities = Array.from(new Set(hospitals.map((h) => h.city).filter(Boolean))).map((c) => ({
    value: c,
    label: c
  }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Find Hospitals & Departments
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Search verified hospitals, inspect live department queues, and book your visit.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card flex flex-col sm:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by hospital name, city, or specialty..."
            className="flex-1"
          />
          <Select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            options={cities}
            placeholder="All Cities"
            className="sm:w-52"
          />
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading approved hospitals..." />
          </div>
        ) : hospitals.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No hospitals match your search"
            description="Try clearing your city filter or searching another hospital name."
            actionText="Reset Filters"
            onAction={() => {
              setSearch('');
              setCity('');
            }}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {hospitals.map((hospital) => (
              <div
                key={hospital._id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    {hospital.logo ? (
                      <img
                        src={formatAssetUrl(hospital.logo)}
                        alt={hospital.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-700 flex items-center justify-center border border-navy-100">
                        <Building2 size={22} />
                      </div>
                    )}
                    <Badge variant="primary">{hospital.type}</Badge>
                  </div>

                  <h3 className="text-lg font-bold text-navy-900 mt-4">{hospital.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                    <MapPin size={13} className="text-teal-600 shrink-0" />
                    {hospital.address}, {hospital.city}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                    <Phone size={13} className="text-slate-400 shrink-0" />
                    {hospital.phone} · {hospital.operatingHours}
                  </p>

                  {hospital.description && (
                    <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                      {hospital.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {(hospital.departments || []).map((dept) => (
                      <span
                        key={dept._id}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                      >
                        {dept.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="flex items-center gap-1 font-medium">
                      <Stethoscope size={14} className="text-navy-600" />
                      {hospital.doctorCount} Doctors
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-teal-700">
                      <Clock size={14} className="text-teal-600" />
                      {hospital.waitingCount} Waiting in Queue
                    </span>
                  </div>

                  <Link to={`/patient/hospitals/${hospital._id}`} className="block">
                    <Button className="w-full" size="sm">
                      Browse Doctors & Book <ArrowRight size={14} />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FindHospitals;
