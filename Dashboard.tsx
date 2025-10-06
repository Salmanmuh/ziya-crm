import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { Card } from '../components/UI';
import { CheckSquareIcon, BotIcon, ChartPieIcon, FlameIcon, DollarSignIcon, TrendingUpIcon, LineChartIcon } from '../components/Icons';
import type { Task, Lead, Deal, Page } from '../types';
import { DealStage, TaskStatus, LeadStage } from '../types';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; change?: string; onClick?: () => void; }> = ({ title, value, icon, change, onClick }) => (
  <div onClick={onClick} className={onClick ? 'cursor-pointer' : ''}>
    <Card className={`p-5 dark:bg-gray-800 dark:border-gray-700 h-full ${onClick ? 'hover:border-primary-500 hover:shadow-md transition-all' : ''}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
        {icon}
      </div>
      <div className="mt-2">
        <p className="text-3xl font-bold text-gray-800 dark:text-white">{value}</p>
        {change && <p className="text-xs text-green-500 mt-1">{change}</p>}
      </div>
    </Card>
  </div>
);

const TaskItem: React.FC<{ task: Task; onToggle: (id: string) => void }> = ({ task, onToggle }) => (
    <div className="flex items-center space-x-3 py-3 border-b border-gray-100 last:border-b-0 dark:border-gray-700">
        <input 
            type="checkbox" 
            className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer dark:bg-gray-700 dark:border-gray-600" 
            checked={task.status === TaskStatus.Completed}
            onChange={() => onToggle(task.id)}
        />
        <p className={`text-sm flex-1 ${task.status === TaskStatus.Completed ? 'text-gray-500 line-through dark:text-gray-400' : 'text-gray-700 dark:text-gray-200'}`}>{task.title}</p>
    </div>
);

interface DashboardPageProps {
    deals: Deal[];
    tasks: Task[];
    leads: Lead[];
    onToggleTask: (id: string) => void;
    setActivePage: (page: Page) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ deals, tasks, leads, onToggleTask, setActivePage }) => {
    const totalRevenue = deals.filter(d => d.stage === DealStage.ClosedWon).reduce((sum, deal) => sum + deal.value, 0);
    const dealsInPipeline = deals.filter(d => d.stage !== DealStage.ClosedWon && d.stage !== DealStage.ClosedLost).length;
    const hotLeadsCount = leads.filter(l => l.score > 25 && l.stage !== LeadStage.ClosedWon && l.stage !== LeadStage.ClosedLost).length;
    const activeTasks = tasks.filter(t => t.status !== TaskStatus.Completed).length;

    const dealPipelineValue = Object.values(DealStage)
        .filter(stage => stage !== DealStage.ClosedWon && stage !== DealStage.ClosedLost)
        .map(stage => ({
          name: stage,
          value: deals.filter(d => d.stage === stage).reduce((sum, deal) => sum + deal.value, 0)
        }));
    
    const monthlySalesData = deals
      .filter(d => d.stage === DealStage.ClosedWon)
      .reduce((acc, deal) => {
        const month = new Date(deal.closeDate).toLocaleString('default', { month: 'short' });
        acc[month] = (acc[month] || 0) + deal.value;
        return acc;
      }, {} as Record<string, number>);

    const salesDataForChart = Object.entries(monthlySalesData).map(([name, Sales]) => ({ name, Sales }));

    // Data for Lead Conversion Pie Chart
    const wonLeads = leads.filter(l => l.stage === LeadStage.ClosedWon).length;
    const lostLeads = leads.filter(l => l.stage === LeadStage.ClosedLost).length;
    const activeLeads = leads.length - wonLeads - lostLeads;

    const leadConversionData = [
        { name: 'Won', value: wonLeads },
        { name: 'Active', value: activeLeads },
        { name: 'Lost', value: lostLeads },
    ];
    const LEAD_CONVERSION_COLORS = ['#16a34a', '#3b82f6', '#ef4444'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
            <p className="text-gray-500 mt-1 dark:text-gray-400">Here's a snapshot of your business activities.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Deals in Pipeline" value={dealsInPipeline.toString()} icon={<TrendingUpIcon className="w-5 h-5 text-gray-400"/>} onClick={() => setActivePage('deals')} />
        <StatCard title="Hot Leads" value={hotLeadsCount.toString()} icon={<FlameIcon className="w-5 h-5 text-gray-400"/>} onClick={() => setActivePage('leads')} />
        <StatCard title="Active Tasks" value={activeTasks.toString()} icon={<CheckSquareIcon className="w-5 h-5 text-gray-400"/>} onClick={() => setActivePage('tasks')} />
        <StatCard title="Total Revenue" value={`$${(totalRevenue/1000).toFixed(1)}k`} icon={<DollarSignIcon className="w-5 h-5 text-gray-400"/>} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Sales Overview Line Chart */}
        <Card className="lg:col-span-3 p-6 dark:bg-gray-800 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                <LineChartIcon className="w-5 h-5 mr-3 text-primary-600" />
                Sales Overview
            </h3>
          </div>
          <div className="h-80 -ml-4">
            <ResponsiveContainer>
              <LineChart data={salesDataForChart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-gray-600" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} className="dark:fill-gray-400" />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} tickFormatter={(value) => `$${value/1000}k`} dx={-10} className="dark:fill-gray-400" />
                <Tooltip cursor={{fill: 'rgba(239, 246, 255, 0.5)'}} contentStyle={{backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem'}} itemStyle={{color: '#1f2937'}}/>
                <Line type="monotone" dataKey="Sales" stroke="#2563eb" strokeWidth={2} dot={{ r: 4, fill: '#2563eb' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* My Tasks */}
        <Card className="lg:col-span-2 p-6 dark:bg-gray-800 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 dark:text-white flex items-center">
                <CheckSquareIcon className="w-5 h-5 mr-3 text-primary-600" />
                My Tasks
            </h3>
            <div className="space-y-1">
                {tasks.filter(t => t.status !== TaskStatus.Completed).slice(0, 5).map(task => (
                    <TaskItem key={task.id} task={task} onToggle={onToggleTask} />
                ))}
                {tasks.filter(t => t.status !== TaskStatus.Completed).length === 0 && (
                    <p className="text-sm text-gray-500 py-4 text-center dark:text-gray-400">No pending tasks. Great job!</p>
                )}
            </div>
        </Card>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Deal Pipeline */}
            <Card className="p-6 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center mb-4">
                    <TrendingUpIcon className="w-6 h-6 text-primary-600 mr-3" />
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Deal Pipeline</h3>
                </div>
                <div className="h-80 -ml-4">
                    <ResponsiveContainer>
                        <BarChart data={dealPipelineValue} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" className="dark:stroke-gray-600" />
                            <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} tickFormatter={(value) => `$${Number(value)/1000}k`} className="dark:fill-gray-400" />
                            <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} width={100} className="dark:fill-gray-400" />
                            <Tooltip 
                                cursor={{fill: 'rgba(239, 246, 255, 0.5)'}} 
                                contentStyle={{backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem'}}
                                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Value']}
                                labelStyle={{ fontWeight: 'bold' }}
                            />
                            <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            {/* Lead Conversion */}
            <Card className="p-6 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center mb-4">
                    <ChartPieIcon className="w-6 h-6 text-primary-600 mr-3" />
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Lead Conversion</h3>
                </div>
                <div className="h-80">
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie
                                data={leadConversionData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={110}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                                    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                                    return (
                                        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="font-bold text-sm">
                                            {`${(percent * 100).toFixed(0)}%`}
                                        </text>
                                    );
                                }}
                            >
                                {leadConversionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={LEAD_CONVERSION_COLORS[index % LEAD_CONVERSION_COLORS.length]} className="focus:outline-none" />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => [value, "Leads"]} />
                            <Legend iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </div>

        {/* AI Insights */}
        <Card className="p-6 dark:bg-gray-800 dark:border-gray-700">
            <div className="flex items-center mb-4">
                <BotIcon className="w-6 h-6 text-primary-600 mr-3" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">AI Insights</h3>
            </div>
            <ul className="space-y-3 sm:grid sm:grid-cols-1 md:grid-cols-3 sm:gap-4 sm:space-y-0">
                <li className="text-sm p-3 bg-gray-50 rounded-lg text-gray-700 dark:bg-gray-700 dark:text-gray-200">💡 <span className="font-semibold text-gray-800 dark:text-white">Follow up:</span> You haven't contacted 'Aisha Khan' in 8 days.</li>
                <li className="text-sm p-3 bg-gray-50 rounded-lg text-gray-700 dark:bg-gray-700 dark:text-gray-200">📈 <span className="font-semibold text-gray-800 dark:text-white">High-value lead:</span> 'Mobile App Development' is in negotiation. Prioritize this deal.</li>
                <li className="text-sm p-3 bg-gray-50 rounded-lg text-gray-700 dark:bg-gray-700 dark:text-gray-200">✅ <span className="font-semibold text-gray-800 dark:text-white">Productivity tip:</span> You have 2 high-priority tasks due today. Focus on them.</li>
            </ul>
        </Card>
    </div>
  );
};

export default DashboardPage;