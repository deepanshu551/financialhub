import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useFamily } from '@/contexts/FamilyContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, SignOut, CaretDown, Sun, Moon } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const { user, logout } = useAuth();
  const { selectedMember, setSelectedMember, familyMembers } = useFamily();
  const { theme, toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-[#0C1310]/60 backdrop-blur-2xl border-b border-white/5 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-light tracking-tight text-white" style={{fontFamily: 'Outfit'}}>
            Welcome back, {user?.name || 'User'}
          </h2>
          <p className="text-sm text-[#9CA3AF] mt-1">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            data-testid="theme-toggle"
            className="w-10 h-10 rounded-xl bg-[#0C1310] border border-white/5 hover:border-white/10 flex items-center justify-center transition-colors"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun size={18} weight="duotone" className="text-[#FBBF24]" /> : <Moon size={18} weight="duotone" className="text-[#FBBF24]" />}
          </button>

          {/* Family Member Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger data-testid="family-switcher" className="flex items-center gap-2 px-4 py-2 bg-[#0C1310] border border-white/5 rounded-xl hover:border-white/10 transition-colors">
              <span className="text-sm text-white">{selectedMember}</span>
              <CaretDown size={16} className="text-[#9CA3AF]" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-[#0C1310] border-white/10">
              <DropdownMenuLabel className="text-[#9CA3AF] text-xs uppercase tracking-wider">Select Member</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              {familyMembers.map((member) => (
                <DropdownMenuItem
                  key={member.id}
                  onClick={() => setSelectedMember(member.name)}
                  className="text-white hover:bg-white/5 focus:bg-white/5 cursor-pointer"
                >
                  {member.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger data-testid="user-menu">
              <Avatar className="w-10 h-10 border-2 border-[#FBBF24]/20">
                <AvatarImage src="https://images.pexels.com/photos/36061432/pexels-photo-36061432.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100" />
                <AvatarFallback className="bg-[#FBBF24]/10 text-[#FBBF24]">
                  {user?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-[#0C1310] border-white/10">
              <DropdownMenuLabel className="text-white">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-[#9CA3AF]">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem className="text-white hover:bg-white/5 focus:bg-white/5 cursor-pointer">
                <User size={16} className="mr-2" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleLogout}
                data-testid="logout-button"
                className="text-[#F43F5E] hover:bg-[#F43F5E]/10 focus:bg-[#F43F5E]/10 cursor-pointer"
              >
                <SignOut size={16} className="mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Header;
