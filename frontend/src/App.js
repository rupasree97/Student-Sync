import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Textarea } from './components/ui/textarea';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Checkbox } from './components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './components/ui/dialog';
import { ScrollArea } from './components/ui/scroll-area';
import { Users, Brain, MessageCircle, Calendar, Star, Plus, X, Search, UserCheck, Eye, Send, Clock, MapPin, Briefcase } from 'lucide-react';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

function App() {
  const [currentTab, setCurrentTab] = useState('register');
  const [students, setStudents] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatPartner, setChatPartner] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  // Registration form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    skills: [],
    interests: [],
    availability: [],
    working_style: {
      preferred_location: '',
      preferred_time: '',
      project_type: ''
    },
    personality_scores: {
      introvert_extrovert: 3,
      leader_collaborator: 3,
      structured_flexible: 3,
      analytical_creative: 3,
      competitive_cooperative: 3
    }
  });

  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  const skillOptions = [
    'JavaScript', 'Python', 'React', 'Node.js', 'Data Science', 'Machine Learning',
    'UI/UX Design', 'Project Management', 'Marketing', 'Business Analysis',
    'Mobile Development', 'DevOps', 'Cybersecurity', 'Blockchain', 'AI/ML'
  ];

  const interestOptions = [
    'Web Development', 'Mobile Apps', 'Data Science', 'AI/Machine Learning',
    'Fintech', 'Healthcare Tech', 'EdTech', 'E-commerce', 'Gaming',
    'Social Impact', 'Sustainability', 'IoT', 'AR/VR', 'Blockchain'
  ];

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Chat functionality
  const openChat = (partner) => {
    setChatPartner(partner);
    setShowChatModal(true);
    // Initialize with some demo messages
    setChatMessages([
      {
        id: 1,
        sender: partner.name,
        message: `Hi! I saw we're a ${matches.find(m => m.student.student_id === partner.student_id)?.compatibility_score}% match. Would love to collaborate!`,
        timestamp: new Date(Date.now() - 5 * 60 * 1000)
      }
    ]);
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: chatMessages.length + 1,
        sender: 'You',
        message: newMessage,
        timestamp: new Date()
      };
      setChatMessages([...chatMessages, message]);
      setNewMessage('');
      
      // Simulate partner response
      setTimeout(() => {
        const response = {
          id: chatMessages.length + 2,
          sender: chatPartner.name,
          message: "That sounds great! When would be a good time to start working together?",
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, response]);
      }, 2000);
    }
  };

  const openProfile = (student) => {
    setSelectedStudent(student);
    setShowProfileModal(true);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/students`);
      setStudents(response.data.students);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handlePersonalityChange = (trait, value) => {
    setFormData(prev => ({
      ...prev,
      personality_scores: { ...prev.personality_scores, [trait]: parseInt(value) }
    }));
  };

  const addSkill = (skill) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
    }
    setSkillInput('');
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const addInterest = (interest) => {
    if (interest && !formData.interests.includes(interest)) {
      setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, interest]
      }));
    }
    setInterestInput('');
  };

  const removeInterest = (interestToRemove) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(interest => interest !== interestToRemove)
    }));
  };

  const toggleAvailability = (day) => {
    setFormData(prev => ({
      ...prev,
      availability: prev.availability.includes(day)
        ? prev.availability.filter(d => d !== day)
        : [...prev.availability, day]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${BACKEND_URL}/api/students`, formData);
      alert('Profile created successfully!');
      setFormData({
        name: '',
        email: '',
        bio: '',
        skills: [],
        interests: [],
        availability: [],
        working_style: { preferred_location: '', preferred_time: '', project_type: '' },
        personality_scores: {
          introvert_extrovert: 3,
          leader_collaborator: 3,
          structured_flexible: 3,
          analytical_creative: 3,
          competitive_cooperative: 3
        }
      });
      fetchStudents();
      setCurrentTab('browse');
    } catch (error) {
      alert('Error creating profile: ' + (error.response?.data?.detail || error.message));
    }
    setLoading(false);
  };

  const findMatches = async (studentId) => {
    setLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/matches`, {
        student_id: studentId,
        limit: 5
      });
      setMatches(response.data.matches);
      setCurrentTab('matches');
    } catch (error) {
      alert('Error finding matches: ' + (error.response?.data?.detail || error.message));
    }
    setLoading(false);
  };

  const PersonalitySlider = ({ trait, label, leftLabel, rightLabel }) => (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-slate-700">{label}</Label>
      <div className="flex items-center space-x-4">
        <span className="text-xs text-slate-500 w-20 text-right">{leftLabel}</span>
        <input
          type="range"
          min="1"
          max="5"
          value={formData.personality_scores[trait]}
          onChange={(e) => handlePersonalityChange(trait, e.target.value)}
          className="flex-1 h-2 bg-gradient-to-r from-blue-200 to-purple-200 rounded-lg appearance-none cursor-pointer slider"
        />
        <span className="text-xs text-slate-500 w-20">{rightLabel}</span>
      </div>
      <div className="text-center text-sm text-slate-600">
        Score: {formData.personality_scores[trait]}/5
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">StudySync</h1>
                <p className="text-sm text-slate-600">Smart Team Matching Platform</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                {students.length} Students Registered
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px] mx-auto mb-8 bg-white/50 backdrop-blur-sm">
            <TabsTrigger value="register" className="flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>Register</span>
            </TabsTrigger>
            <TabsTrigger value="browse" className="flex items-center space-x-2">
              <Search className="h-4 w-4" />
              <span>Browse</span>
            </TabsTrigger>
            <TabsTrigger value="matches" className="flex items-center space-x-2">
              <UserCheck className="h-4 w-4" />
              <span>Matches</span>
            </TabsTrigger>
          </TabsList>

          {/* Registration Tab */}
          <TabsContent value="register" className="space-y-6">
            <Card className="max-w-4xl mx-auto bg-white/70 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold text-slate-800">Create Your Profile</CardTitle>
                <CardDescription className="text-slate-600">
                  Tell us about yourself to find the perfect study partners and project teammates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Basic Info */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="bg-white/80"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="bg-white/80"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio (Optional)</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      placeholder="Tell us a bit about yourself, your goals, and what you're working on..."
                      className="bg-white/80"
                    />
                  </div>

                  {/* Skills Section */}
                  <div className="space-y-4">
                    <Label className="text-lg font-semibold text-slate-800">Skills & Expertise</Label>
                    <div className="flex space-x-2">
                      <Select onValueChange={addSkill}>
                        <SelectTrigger className="flex-1 bg-white/80">
                          <SelectValue placeholder="Select a skill" />
                        </SelectTrigger>
                        <SelectContent>
                          {skillOptions.map(skill => (
                            <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex space-x-2">
                        <Input
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          placeholder="Or type a custom skill"
                          className="bg-white/80"
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill(skillInput))}
                        />
                        <Button type="button" onClick={() => addSkill(skillInput)} size="sm">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.skills.map(skill => (
                        <Badge key={skill} variant="secondary" className="bg-blue-100 text-blue-700 pr-1">
                          {skill}
                          <button type="button" onClick={() => removeSkill(skill)} className="ml-1 hover:bg-blue-200 rounded">
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Interests Section */}
                  <div className="space-y-4">
                    <Label className="text-lg font-semibold text-slate-800">Interests & Project Types</Label>
                    <div className="flex space-x-2">
                      <Select onValueChange={addInterest}>
                        <SelectTrigger className="flex-1 bg-white/80">
                          <SelectValue placeholder="Select an interest" />
                        </SelectTrigger>
                        <SelectContent>
                          {interestOptions.map(interest => (
                            <SelectItem key={interest} value={interest}>{interest}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex space-x-2">
                        <Input
                          value={interestInput}
                          onChange={(e) => setInterestInput(e.target.value)}
                          placeholder="Or type a custom interest"
                          className="bg-white/80"
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest(interestInput))}
                        />
                        <Button type="button" onClick={() => addInterest(interestInput)} size="sm">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.interests.map(interest => (
                        <Badge key={interest} variant="secondary" className="bg-purple-100 text-purple-700 pr-1">
                          {interest}
                          <button type="button" onClick={() => removeInterest(interest)} className="ml-1 hover:bg-purple-200 rounded">
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Working Preferences */}
                  <div className="space-y-4">
                    <Label className="text-lg font-semibold text-slate-800">Working Preferences</Label>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="preferred_location">Preferred Location</Label>
                        <Select onValueChange={(value) => setFormData(prev => ({
                          ...prev,
                          working_style: { ...prev.working_style, preferred_location: value }
                        }))}>
                          <SelectTrigger className="bg-white/80">
                            <SelectValue placeholder="Select location" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="remote">Remote</SelectItem>
                            <SelectItem value="in-person">In-person</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="preferred_time">Preferred Time</Label>
                        <Select onValueChange={(value) => setFormData(prev => ({
                          ...prev,
                          working_style: { ...prev.working_style, preferred_time: value }
                        }))}>
                          <SelectTrigger className="bg-white/80">
                            <SelectValue placeholder="Select time" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="morning">Morning (8AM-12PM)</SelectItem>
                            <SelectItem value="afternoon">Afternoon (12PM-6PM)</SelectItem>
                            <SelectItem value="evening">Evening (6PM-10PM)</SelectItem>
                            <SelectItem value="flexible">Flexible</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="project_type">Project Type Preference</Label>
                        <Select onValueChange={(value) => setFormData(prev => ({
                          ...prev,
                          working_style: { ...prev.working_style, project_type: value }
                        }))}>
                          <SelectTrigger className="bg-white/80">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="short-term">Short-term (&lt; 1 month)</SelectItem>
                            <SelectItem value="medium-term">Medium-term (1-3 months)</SelectItem>
                            <SelectItem value="long-term">Long-term (&gt; 3 months)</SelectItem>
                            <SelectItem value="ongoing">Ongoing collaboration</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="space-y-4">
                    <Label className="text-lg font-semibold text-slate-800">Weekly Availability</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {daysOfWeek.map(day => (
                        <div key={day} className="flex items-center space-x-2">
                          <Checkbox
                            id={day}
                            checked={formData.availability.includes(day)}
                            onCheckedChange={() => toggleAvailability(day)}
                          />
                          <Label htmlFor={day} className="text-sm font-medium">{day}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Personality Test */}
                  <div className="space-y-6">
                    <div className="text-center">
                      <Label className="text-lg font-semibold text-slate-800 flex items-center justify-center space-x-2">
                        <Brain className="h-5 w-5" />
                        <span>Personality & Work Style Assessment</span>
                      </Label>
                      <p className="text-sm text-slate-600 mt-1">Help us understand your working style for better matches</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <PersonalitySlider
                        trait="introvert_extrovert"
                        label="Social Energy"
                        leftLabel="Introvert"
                        rightLabel="Extrovert"
                      />
                      <PersonalitySlider
                        trait="leader_collaborator"
                        label="Leadership Style"
                        leftLabel="Collaborator"
                        rightLabel="Leader"
                      />
                      <PersonalitySlider
                        trait="structured_flexible"
                        label="Work Approach"
                        leftLabel="Structured"
                        rightLabel="Flexible"
                      />
                      <PersonalitySlider
                        trait="analytical_creative"
                        label="Thinking Style"
                        leftLabel="Analytical"
                        rightLabel="Creative"
                      />
                      <PersonalitySlider
                        trait="competitive_cooperative"
                        label="Team Dynamics"
                        leftLabel="Cooperative"
                        rightLabel="Competitive"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 text-lg"
                  >
                    {loading ? 'Creating Profile...' : 'Create Profile & Find Matches'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Browse Students Tab */}
          <TabsContent value="browse" className="space-y-6">
            <Card className="max-w-6xl mx-auto bg-white/70 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-slate-800 flex items-center space-x-2">
                  <Users className="h-6 w-6" />
                  <span>Registered Students</span>
                </CardTitle>
                <CardDescription>
                  Browse all registered students and find potential matches
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {students.map(student => (
                    <Card key={student.student_id} className="bg-white/80 hover:bg-white/90 transition-all duration-300 border border-slate-200 hover:shadow-lg">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg text-slate-800">{student.name}</CardTitle>
                            <CardDescription className="text-sm">{student.email}</CardDescription>
                          </div>
                        </div>
                        {student.bio && (
                          <p className="text-sm text-slate-600 mt-2 line-clamp-2">{student.bio}</p>
                        )}
                      </CardHeader>
                      <CardContent className="pt-0 space-y-4">
                        {student.skills && student.skills.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-slate-700 mb-2">SKILLS</p>
                            <div className="flex flex-wrap gap-1">
                              {student.skills.slice(0, 3).map(skill => (
                                <Badge key={skill} variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                                  {skill}
                                </Badge>
                              ))}
                              {student.skills.length > 3 && (
                                <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-600">
                                  +{student.skills.length - 3}
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                        {student.interests && student.interests.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-slate-700 mb-2">INTERESTS</p>
                            <div className="flex flex-wrap gap-1">
                              {student.interests.slice(0, 2).map(interest => (
                                <Badge key={interest} variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                                  {interest}
                                </Badge>
                              ))}
                              {student.interests.length > 2 && (
                                <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-600">
                                  +{student.interests.length - 2}
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                        <Button
                          onClick={() => findMatches(student.student_id)}
                          disabled={loading}
                          size="sm"
                          className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
                        >
                          <Star className="h-4 w-4 mr-2" />
                          Find Matches
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {students.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600 text-lg">No students registered yet</p>
                    <p className="text-slate-500">Be the first to create a profile!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Matches Tab */}
          <TabsContent value="matches" className="space-y-6">
            <Card className="max-w-6xl mx-auto bg-white/70 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-slate-800 flex items-center space-x-2">
                  <UserCheck className="h-6 w-6" />
                  <span>Compatible Matches</span>
                </CardTitle>
                <CardDescription>
                  Students with high compatibility scores based on skills, interests, and personality
                </CardDescription>
              </CardHeader>
              <CardContent>
                {matches.length > 0 ? (
                  <div className="space-y-4">
                    {matches.map((match, index) => (
                      <Card key={match.student.student_id} className="bg-gradient-to-r from-white/80 to-white/60 border border-slate-200 hover:shadow-lg transition-all duration-300">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="text-xl font-semibold text-slate-800">{match.student.name}</h3>
                                <div className="flex items-center space-x-2">
                                  <div className={`w-3 h-3 rounded-full ${
                                    match.compatibility_score >= 80 ? 'bg-green-500' :
                                    match.compatibility_score >= 60 ? 'bg-yellow-500' : 'bg-orange-500'
                                  }`} />
                                  <Badge variant="secondary" className={`font-semibold ${
                                    match.compatibility_score >= 80 ? 'bg-green-100 text-green-700' :
                                    match.compatibility_score >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-orange-100 text-orange-700'
                                  }`}>
                                    {match.compatibility_score}% Match
                                  </Badge>
                                </div>
                              </div>
                              <p className="text-slate-600 mb-3">{match.student.email}</p>
                              {match.student.bio && (
                                <p className="text-slate-700 mb-4">{match.student.bio}</p>
                              )}
                            </div>
                          </div>

                          <div className="grid md:grid-cols-2 gap-6">
                            <div>
                              <h4 className="text-sm font-semibold text-slate-700 mb-3">COMPATIBILITY REASONS</h4>
                              <ul className="space-y-2">
                                {match.compatibility_reasons.map((reason, idx) => (
                                  <li key={idx} className="flex items-start space-x-2">
                                    <Star className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-600">{reason}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="space-y-4">
                              {match.student.skills && match.student.skills.length > 0 && (
                                <div>
                                  <h4 className="text-sm font-semibold text-slate-700 mb-2">SKILLS</h4>
                                  <div className="flex flex-wrap gap-2">
                                    {match.student.skills.map(skill => (
                                      <Badge key={skill} variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                                        {skill}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {match.student.interests && match.student.interests.length > 0 && (
                                <div>
                                  <h4 className="text-sm font-semibold text-slate-700 mb-2">INTERESTS</h4>
                                  <div className="flex flex-wrap gap-2">
                                    {match.student.interests.map(interest => (
                                      <Badge key={interest} variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                                        {interest}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex space-x-3 mt-6 pt-4 border-t border-slate-200">
                            <Button 
                              size="sm" 
                              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                              onClick={() => openChat(match)}
                            >
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Start Chat
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="flex-1 border-slate-300 hover:bg-slate-50"
                              onClick={() => openProfile(match.student)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Profile
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <UserCheck className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600 text-lg">No matches found yet</p>
                    <p className="text-slate-500">Try browsing students and finding matches for them</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Profile Modal */}
      <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedStudent && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <span>{selectedStudent.name}</span>
                    <p className="text-sm text-slate-500 font-normal">{selectedStudent.email}</p>
                  </div>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                {selectedStudent.bio && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">About</h3>
                    <p className="text-slate-600 bg-slate-50 p-4 rounded-lg">{selectedStudent.bio}</p>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                  {selectedStudent.skills && selectedStudent.skills.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center space-x-2">
                        <Brain className="h-5 w-5" />
                        <span>Skills & Expertise</span>
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedStudent.skills.map(skill => (
                          <Badge key={skill} className="bg-blue-100 text-blue-700 px-3 py-1">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedStudent.interests && selectedStudent.interests.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center space-x-2">
                        <Star className="h-5 w-5" />
                        <span>Interests</span>
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedStudent.interests.map(interest => (
                          <Badge key={interest} className="bg-purple-100 text-purple-700 px-3 py-1">
                            {interest}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {selectedStudent.working_style && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center space-x-2">
                      <Briefcase className="h-5 w-5" />
                      <span>Working Preferences</span>
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      {selectedStudent.working_style.preferred_location && (
                        <div className="bg-slate-50 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <MapPin className="h-4 w-4 text-slate-600" />
                            <span className="text-sm font-medium text-slate-600">Location</span>
                          </div>
                          <p className="text-slate-800 capitalize">{selectedStudent.working_style.preferred_location}</p>
                        </div>
                      )}
                      {selectedStudent.working_style.preferred_time && (
                        <div className="bg-slate-50 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <Clock className="h-4 w-4 text-slate-600" />
                            <span className="text-sm font-medium text-slate-600">Time</span>
                          </div>
                          <p className="text-slate-800 capitalize">{selectedStudent.working_style.preferred_time}</p>
                        </div>
                      )}
                      {selectedStudent.working_style.project_type && (
                        <div className="bg-slate-50 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <Calendar className="h-4 w-4 text-slate-600" />
                            <span className="text-sm font-medium text-slate-600">Project Type</span>
                          </div>
                          <p className="text-slate-800 capitalize">{selectedStudent.working_style.project_type}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedStudent.availability && selectedStudent.availability.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-3">Weekly Availability</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedStudent.availability.map(day => (
                        <Badge key={day} variant="outline" className="border-green-300 text-green-700">
                          {day}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedStudent.personality_scores && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center space-x-2">
                      <Brain className="h-5 w-5" />
                      <span>Personality Profile</span>
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-slate-600">Social Energy</span>
                          <span className="text-sm text-slate-800">{selectedStudent.personality_scores.introvert_extrovert}/5</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" 
                            style={{ width: `${(selectedStudent.personality_scores.introvert_extrovert / 5) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Introvert</span>
                          <span>Extrovert</span>
                        </div>
                      </div>
                      
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-slate-600">Leadership Style</span>
                          <span className="text-sm text-slate-800">{selectedStudent.personality_scores.leader_collaborator}/5</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full" 
                            style={{ width: `${(selectedStudent.personality_scores.leader_collaborator / 5) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Collaborator</span>
                          <span>Leader</span>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-slate-600">Work Approach</span>
                          <span className="text-sm text-slate-800">{selectedStudent.personality_scores.structured_flexible}/5</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" 
                            style={{ width: `${(selectedStudent.personality_scores.structured_flexible / 5) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Structured</span>
                          <span>Flexible</span>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-slate-600">Thinking Style</span>
                          <span className="text-sm text-slate-800">{selectedStudent.personality_scores.analytical_creative}/5</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full" 
                            style={{ width: `${(selectedStudent.personality_scores.analytical_creative / 5) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>Analytical</span>
                          <span>Creative</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Chat Modal */}
      <Dialog open={showChatModal} onOpenChange={setShowChatModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          {chatPartner && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-slate-800 flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                    <MessageCircle className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <span>Chat with {chatPartner.name}</span>
                    <p className="text-sm text-slate-500 font-normal">
                      {matches.find(m => m.student.student_id === chatPartner.student_id)?.compatibility_score}% compatibility match
                    </p>
                  </div>
                </DialogTitle>
              </DialogHeader>
              
              <div className="flex-1 flex flex-col space-y-4">
                {/* Chat Messages */}
                <ScrollArea className="flex-1 h-96 p-4 bg-slate-50 rounded-lg">
                  <div className="space-y-4">
                    {chatMessages.map(message => (
                      <div key={message.id} className={`flex ${message.sender === 'You' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs px-4 py-2 rounded-lg ${
                          message.sender === 'You' 
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                            : 'bg-white text-slate-800 border border-slate-200'
                        }`}>
                          <p className="text-sm">{message.message}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                {/* Message Input */}
                <div className="flex space-x-2 pt-4 border-t border-slate-200">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1"
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  />
                  <Button 
                    onClick={sendMessage}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>

                {/* Connection Info */}
                <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <div className="flex items-center space-x-2 text-sm text-green-700">
                    <Users className="h-4 w-4" />
                    <span>
                      You're connected! Based on your compatibility score, you both share interests in{' '}
                      {chatPartner.interests?.slice(0, 2).join(' and ') || 'similar projects'}.
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default App;