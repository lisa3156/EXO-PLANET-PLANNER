import React from 'react';

type P = { size?: number; className?: string; style?: React.CSSProperties };

const Svg = ({ size = 24, children, ...rest }: P & { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...rest}>
    {children}
  </svg>
);

export const Plus = (p: P) => <Svg {...p}><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z" /></Svg>;
export const Pencil = (p: P) => <Svg {...p}><path d="M4 16.5V20h3.5L19.8 7.7l-3.5-3.5L4 16.5zM20.7 4.6a1 1 0 0 0 0-1.4l-1.9-1.9a1 1 0 0 0-1.4 0l-1.6 1.6 3.5 3.5 1.4-1.8z" /></Svg>;
export const X = (p: P) => <Svg {...p}><path d="M6.4 5.3 12 10.9l5.6-5.6 1.4 1.4-5.6 5.6 5.6 5.6-1.4 1.4-5.6-5.6-5.6 5.6-1.4-1.4 5.6-5.6-5.6-5.6z" /></Svg>;
export const Trash2 = (p: P) => <Svg {...p}><path d="M9 3h6l1 2h4v2H4V5h4l1-2zM6 9h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 9zm4 2v8h2v-8h-2zm4 0v8h2v-8h-2z" /></Svg>;
export const Ticket = (p: P) => <Svg {...p}><path d="M4 6h16a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4V7a1 1 0 0 1 1-1zm9 2v2h2V8h-2zm0 4v2h2v-2h-2zm0 4v2h2v-2h-2z" /></Svg>;
export const Plane = (p: P) => <Svg {...p}><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5L21 16z" /></Svg>;
export const BedDouble = (p: P) => <Svg {...p}><path d="M3 4h2v16H3V4zm3 5h13a2 2 0 0 1 2 2v5H6V9zm1 2v3h5v-3H7zm7 0v3h4v-1a2 2 0 0 0-2-2h-2z" /></Svg>;
export const Wallet = (p: P) => <Svg {...p}><path d="M4 5h13a3 3 0 0 1 3 3v1h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm0 4v7h14v-3h-3a2 2 0 0 1 0-4h3V9H4zm12 1a1 1 0 1 0 0 2h3v-2h-3z" /></Svg>;
export const MapPin = (p: P) => <Svg {...p}><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" /></Svg>;
export const ChevronRight = (p: P) => <Svg {...p}><path d="M9 5.5 15.5 12 9 18.5 7.6 17.1 12.7 12 7.6 6.9z" /></Svg>;
export const ChevronDown = (p: P) => <Svg {...p}><path d="M5.5 9 12 15.5 18.5 9 17.1 7.6 12 12.7 6.9 7.6z" /></Svg>;
export const Cloud = (p: P) => <Svg {...p}><path d="M7 18a5 5 0 0 1-.6-9.97A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 8.5H7z" /></Svg>;
export const CloudOff = (p: P) => <Svg {...p}><path d="M7 18a5 5 0 0 1-.6-9.97A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 8.5H7z" opacity=".5" /><path d="M3.3 2 2 3.3l18.7 18.7 1.3-1.3z" /></Svg>;
export const CloudUpload = (p: P) => <Svg {...p}><path d="M7 18a5 5 0 0 1-.6-9.97A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 8.5H7z" opacity=".5" /><path d="m12 2.5 4 4h-2.5v5.5h-3V6.5H8l4-4z" /></Svg>;
export const LayoutGrid = (p: P) => <Svg {...p}><path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z" /></Svg>;
export const BarChart3 = (p: P) => <Svg {...p}><path d="M4 20h3V10H4v10zm6.5 0h3V4h-3v16zM17 20h3v-7h-3v7z" /></Svg>;
export const Database = (p: P) => <Svg {...p}><path d="M12 2c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 7.6c1.6 1.2 4.6 1.9 8 1.9s6.4-.7 8-1.9V12c0 1.7-3.6 3-8 3s-8-1.3-8-3V7.6zm0 7c1.6 1.2 4.6 1.9 8 1.9s6.4-.7 8-1.9V19c0 1.7-3.6 3-8 3s-8-1.3-8-3v-4.4z" /></Svg>;
export const LogOut = (p: P) => <Svg {...p}><path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5v-2H5V5h5V3zm5.5 4.1L14.1 8.5l3.5 3.5H8v2h9.6l-3.5 3.5 1.4 1.4L21 12l-5.5-4.9z" /></Svg>;
export const LogIn = (p: P) => <Svg {...p}><path d="M14 3v2h5v14h-5v2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-5zM9.5 4.1 8.1 5.5l3.5 3.5H2v2h9.6L8.1 14.5l1.4 1.4L15 11l-5.5-6.9z" /></Svg>;
export const Trophy = (p: P) => <Svg {...p}><path d="M7 3h10v2h4v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h4v2H7v-2h4v-3.1A5 5 0 0 1 7.4 12H7a4 4 0 0 1-4-4V5h4V3zm0 4H5v1a2 2 0 0 0 2 2V7zm10 0v3a2 2 0 0 0 2-2V7h-2z" /></Svg>;
export const TrendingUp = (p: P) => <Svg {...p}><path d="M3 17.5 9 11l4 4 8-8v4h2V3h-8v2h4.2L13 13.2l-4-4L1.6 16.1l1.4 1.4z" /></Svg>;
export const CheckCircle2 = (p: P) => <Svg {...p}><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.5-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7z" /></Svg>;
export const Clock3 = (p: P) => <Svg {...p}><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v5.4l3.7 2.2-1 1.7L11 13.3V7h2z" /></Svg>;
export const Upload = (p: P) => <Svg {...p}><path d="M12 3 7 8h3v6h4V8h3l-5-5zM4 18v2h16v-2H4z" /></Svg>;
export const Download = (p: P) => <Svg {...p}><path d="M11 3h2v11h3l-4 4-4-4h3V3zM4 19h16v2H4z" /></Svg>;
export const Copy = (p: P) => <Svg {...p}><path d="M8 3h10a2 2 0 0 1 2 2v12h-2V5H8V3zM5 7h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" /></Svg>;
export const RefreshCw = (p: P) => <Svg {...p}><path d="M12 4a8 8 0 0 1 7.5 5.3l-2 .7A6 6 0 0 0 6.7 9.5L9 12H3V6l2.4 2.4A8 8 0 0 1 12 4zm0 16a8 8 0 0 1-7.5-5.3l2-.7a6 6 0 0 0 10.8.5L15 12h6v6l-2.4-2.4A8 8 0 0 1 12 20z" /></Svg>;
export const Info = (p: P) => <Svg {...p}><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" /></Svg>;
export const FileJson = (p: P) => <Svg {...p}><path d="M6 2h8l5 5v15H6V2zm7 2v4h4l-4-4zM9.7 11.5c.9 0 1.6.4 1.9 1.2l-1.2.5c-.1-.4-.4-.6-.8-.6-.5 0-.8.3-.8.8v.3h1.8v2.1H8.8v.5c0 .5.3.7.8.7.4 0 .7-.2.8-.6l1.2.5c-.3.8-1 1.2-2 1.2-1.5 0-2.4-.9-2.4-2.3v-.7c0-1.5.9-2.3 2.5-2.3zm5.6 0c1.5 0 2.4.9 2.4 2.3v.7c0 1.4-.9 2.3-2.4 2.3-1 0-1.7-.4-2-1.2l1.2-.5c.1.4.4.6.8.6.5 0 .8-.2.8-.7v-.5h-1.8v-2.1h1.8v-.3c0-.5-.3-.8-.8-.8-.4 0-.7.2-.8.6l-1.2-.5c.3-.8 1-1.2 2-1.2z" /></Svg>;
export const FileSpreadsheet = (p: P) => <Svg {...p}><path d="M6 2h8l5 5v15H6V2zm7 2v4h4l-4-4zM8.5 11h8.5v1.6H8.5V11zm0 3.2h8.5v1.6H8.5v-1.6zm0 3.2h8.5V19H8.5v-1.6zM11 7h5v1.5h-5V7z" /></Svg>;
export const FileText = (p: P) => <Svg {...p}><path d="M6 2h8l5 5v15H6V2zm7 2v4h4l-4-4zM8.5 12h8v1.6h-8V12zm0 3.2h8v1.6h-8v-1.6zm0-6.4h5V10h-5V8.8z" /></Svg>;
