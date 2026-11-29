import React from "react";
import { Link } from "react-router-dom";
import "./ActionBox.css";

export const ActionBox: React.FC = () => {
    return (
        <section className="box-surface action-box" aria-label="Hızlı işlemler">
            <div className="action-box__intro">
                <strong>Bugün ne yapmak istersin?</strong>
                <span>Alım, satım veya mezatlara göz at.</span>
            </div>
            <div className="action-box__actions">
                <Link className="action-box__action action-box__action--primary" to="/create">İlan / Talep Oluştur</Link>
                <Link className="action-box__action" to="/marketplace">Piyasayı Keşfet</Link>
                <Link className="action-box__action" to="/profile">Profilimi Gör</Link>
            </div>
        </section>
    );
};