import React from 'react';

const AdminHeader = ({ title, subtitle, userEmail, userRole }) => {
    return (
        <header className="mb-8 flex justify-between items-end">
            <div>
                <h2 className="text-3xl font-bold text-white">{title}</h2>
                <p className="text-brand-subtext mt-1">{subtitle}</p>
            </div>
            <div className="text-right pb-1">
                <p className="text-[10px] text-brand-primary font-black uppercase tracking-widest leading-none mb-1">Authenticated As</p>
                <p className="text-xs font-bold text-white uppercase tracking-tight">
                    {userEmail} [{userRole}]
                </p>
            </div>
        </header>
    );
};

export default AdminHeader;
