import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import { ArrowLeft, Plus, Trash2, CheckCircle, Loader2, Mail, Phone, Lock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Button from '../components/Button';

const CATEGORIES = [
  'Electronics', 'Mobile phones', 'Wallets', 'Documents', 'Bags',
  'Jewelry', 'Keys', 'Clothing', 'Books', 'Accessories', 'Others',
];

const STEPS = [
  { id: 1, label: 'Item information' },
  { id: 2, label: 'Location and date' },
  { id: 3, label: 'Photograph' },
  { id: 4, label: 'Contact preferences' },
];

export default function ReportLost() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register, handleSubmit, watch, formState: { errors },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      contactPreference: 'in-app',
      visibilitySettings: { showEmail: false, showPhone: false, showLocation: true },
    },
  });

  const contactPreference = watch('contactPreference');

  const nextStep = () => {
    if (step < STEPS.length) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const removeImage = useCallback((index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const uploadImages = async (fileList) => {
    if (!fileList || fileList.length === 0) return [];
    setUploading(true);
    try {
      const formData = new FormData();
      fileList.forEach((f) => formData.append('images', f));
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data.images || [];
    } catch (err) {
      toast.error('Image upload failed');
      return [];
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data) => {
    const imageFiles = images.filter((img) => img.file).map((img) => img.file);
    const existingUrls = images.filter((img) => !img.file && img.url).map((img) => img.url);

    let uploadedUrls = [];
    if (imageFiles.length > 0) {
      uploadedUrls = await uploadImages(imageFiles);
    }

    const allImages = [...existingUrls, ...uploadedUrls];

    const payload = {
      ...data,
      images: allImages,
      visibilitySettings: data.visibilitySettings || {
        showEmail: false, showPhone: false, showLocation: true,
      },
    };

    setSubmitting(true);
    try {
      await api.post('/lost', payload);
      toast.success('Lost item reported successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length + images.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    const previews = files.map((f) => URL.createObjectURL(f));
    setImages((prev) => [
      ...prev,
      ...files.map((f, i) => ({ file: f, preview: previews[i] })),
    ]);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/dashboard" className="flex items-center gap-2 text-muted hover:text-navy mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to dashboard
          </Link>
          <div className="flex items-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    step > s.id
                      ? 'bg-emerald-500 text-white'
                      : step === s.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-muted'
                  }`}
                >
                  {step > s.id ? <CheckCircle className="w-3 h-3" /> : s.id}
                </div>
                <span
                  className={`text-xs font-medium ${
                    step === s.id ? 'text-indigo-600' : 'text-muted'
                  }`}
                >
                  {s.label}
                </span>
                {i < STEPS.length - 1 && (
                  <div
                    className={`w-6 h-0.5 ${
                      step > s.id ? 'bg-emerald-500' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {step === 1 && <Step1 />}
          {step === 2 && <Step2 />}
          {step === 3 && <Step3 />}
          {step === 4 && <Step4 />}

          <div className="flex justify-between items-center pt-6 border-t border-slate-100">
            {step > 1 && (
              <Button variant="outline" onClick={prevStep} disabled={submitting}>
                Previous
              </Button>
            )}
            {step < STEPS.length ? (
              <Button onClick={nextStep} disabled={submitting}>
                {submitting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  ''
                )}
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit(onSubmit)}
                disabled={submitting || uploading}
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  ''
                )}
                Submit Report
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );

  function Step1() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-navy mb-2">
            Item information
          </h2>
          <p className="text-muted text-sm">
            Tell us about the item you lost.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="label">Item name</label>
            <input
              {...register('itemName', {
                required: 'Item name is required',
              })}
              placeholder="e.g. Black Samsung smartphone"
              className={`input ${
                errors.itemName ? 'border-red-500' : ''
              }`}
            />
            {errors.itemName && (
              <p className="mt-1 text-xs text-red-600">
                {errors.itemName.message}
              </p>
            )}
          </div>
          <div>
            <label className="label">Category</label>
            <select
              {...register('category', {
                required: 'Category is required',
              })}
              className="input"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-red-600">
                {errors.category.message}
              </p>
            )}
          </div>
        </div>
        <div>
          <label className="label">Detailed description</label>
          <textarea
            {...register('description', {
              required: 'Description is required',
              maxLength: { value: 3000, message: 'Too long' },
            })}
            rows={4}
            placeholder="Describe the item in detail..."
            className={`input ${
              errors.description ? 'border-red-500' : ''
            }`}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">
              {errors.description.message}
            </p>
          )}
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <label className="label">Brand</label>
            <input
              {...register('brand')}
              placeholder="e.g. Samsung"
              className="input"
            />
          </div>
          <div>
            <label className="label">Color</label>
            <input
              {...register('color')}
              placeholder="e.g. Black"
              className="input"
            />
          </div>
          <div>
            <label className="label">Distinguishing features</label>
            <input
              {...register('distinguishingFeatures')}
              placeholder="e.g. cracked screen"
              className="input"
            />
          </div>
        </div>
      </div>
    );
  }

  function Step2() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-navy mb-2">
            Location and date
          </h2>
          <p className="text-muted text-sm">
            Where and when did you lose the item?
          </p>
        </div>
        <div>
          <label className="label">Location where item was lost</label>
          <input
            {...register('location', {
              required: 'Location is required',
            })}
            placeholder="e.g. Campus Library"
            className={`input ${
              errors.location ? 'border-red-500' : ''
            }`}
          />
          {errors.location && (
            <p className="mt-1 text-xs text-red-600">
              {errors.location.message}
            </p>
          )}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="label">Date lost</label>
            <input
              {...register('dateLost', {
                required: 'Date is required',
              })}
              type="date"
              className={`input ${
                errors.dateLost ? 'border-red-500' : ''
              }`}
            />
            {errors.dateLost && (
              <p className="mt-1 text-xs text-red-600">
                {errors.dateLost.message}
              </p>
            )}
          </div>
          <div>
            <label className="label">Approximate time</label>
            <input
              {...register('approximateTime')}
              placeholder="e.g. Afternoon"
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="label">Additional location notes</label>
          <textarea
            {...register('locationNotes')}
            rows={3}
            placeholder="Any extra details about the location..."
            className="input"
          />
        </div>
      </div>
    );
  }

  function Step3() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-navy mb-2">Photograph</h2>
          <p className="text-muted text-sm">
            Upload up to 5 clear photos of the item.
          </p>
        </div>
        <div
          className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-indigo-300 transition-colors cursor-pointer"
          onClick={() => document.getElementById('file-input').click()}
        >
          <input
            id="file-input"
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
            className="hidden"
          />
          <Plus className="w-8 h-8 text-slate-400 mb-3" />
          <p className="text-sm text-muted">Click to upload photos</p>
          <p className="text-xs text-slate-400">
            JPG, PNG, WEBP up to 5MB each
          </p>
        </div>
        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative group">
                <img
                  src={img.url || img.preview}
                  alt="preview"
                  className="w-full h-24 object-cover rounded-xl"
                />
                <button
                  onClick={() => removeImage(i)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
                {img.file && uploading && (
                  <div
                    className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl"
                  >
                    <Loader2
                      className="w-4 h-4 text-white animate-spin"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-muted">
          {images.length}/5 images uploaded
        </p>
      </div>
    );
  }

  function Step4() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-navy mb-2">Contact preferences</h2>
          <p className="text-muted text-sm">How would you like to be contacted?</p>
        </div>
        <div className="space-y-4">
          <label className="label">Preferred contact method</label>
          <div className="grid md:grid-cols-3 gap-3">
            {['email', 'phone', 'in-app'].map((method) => (
              <label key={method} className={`flex items-center gap-2 p-4 rounded-2xl border cursor-pointer transition-colors ${contactPreference === method ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-muted hover:border-indigo-200'}`}>
                <input type="radio" {...register('contactPreference')} value={method} className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                <span className="text-sm">{method.charAt(0).toUpperCase() + method.slice(1)}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
          <h3 className="text-sm font-semibold text-navy mb-3">Visibility settings</h3>
          <div className="space-y-3">
            {['showEmail', 'showPhone', 'showLocation'].map((key) => (
              <label key={key} className="flex items-center gap-3 cursor-pointer text-sm">
                <input type="checkbox" {...register(`visibilitySettings.${key}`)} className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                <span>{key === 'showEmail' ? 'Show email' : key === 'showPhone' ? 'Show phone' : 'Show location'}</span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">Your personal contact details are never shown publicly unless you enable them above. All communication happens through FINDIT's secure messaging.</p>
        </div>
      </div>
    );
  }
}
