import React from "react";
import { Link } from "react-router-dom";
import { usePublicProfile } from "../Profile/usePublicProfile";
import "./Sidebar.css";

interface SidebarProps {
  listingCount: number;
  favoriteCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ listingCount, favoriteCount }) => {
    const storedUserName = localStorage.getItem('user_name')?.trim() || 'Hesabım';
    const storedUserId = Number(localStorage.getItem('user_id'));
    const { profile } = usePublicProfile(Number.isInteger(storedUserId) && storedUserId > 0 ? storedUserId : null);
    const userName = profile?.full_name?.trim() || profile?.username?.trim() || storedUserName;
    const profilePath = profile?.is_corporate ? `/profile/${profile.id}` : "/profile";
    
    const initials = userName
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    return(
        <aside className="dash-sidebar">
        <div className="dash-sidebar__profile">
          <div className="dash-sidebar__avatar">{initials}</div>
          <div>
            <h4 className="dash-sidebar__name">{userName}</h4>
            <span className="dash-sidebar__type">ReMarket üyesi</span>
          </div>
        </div>

        <nav className="dash-sidebar__nav">
          <h3 className="dash-sidebar__nav-heading">Senin Faaliyetlerin</h3>
          <ul className="dash-sidebar__nav-list">
            <li>
              <a className="dash-sidebar__nav-item" href="#my-listings">
              <div className="dash-sidebar__item-text">
                <span>İlanlarım</span>
                <span className="dash-sidebar__item-count">{listingCount}</span>
              </div>
              </a>
            </li>
            <li>
              <a className="dash-sidebar__nav-item" href="#favorites">
                <div className="dash-sidebar__item-text">
                  <span>Favorilerim</span>
                  <span className="dash-sidebar__item-count">{favoriteCount}</span>
                </div>
              </a>
            </li>
          </ul>

          <h3 className="dash-sidebar__nav-heading">Keşfet</h3>
          <ul className="dash-sidebar__nav-simple">
            <li><Link to="/marketplace">Piyasadaki ilanlar</Link></li>
            <li><Link to="/create">Yeni ilan oluştur</Link></li>
            <li><Link to={profilePath}>{profile?.is_corporate ? "Mağazam" : "Profilim"}</Link></li>
          </ul>
        </nav>
      </aside>
    );
};