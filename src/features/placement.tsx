import { useEffect } from 'react';
import { navigate } from '../lib/router';
export function PlacementRedirect() { useEffect(() => { navigate('/app/exams', { replace: true }); }, []); return null; }
