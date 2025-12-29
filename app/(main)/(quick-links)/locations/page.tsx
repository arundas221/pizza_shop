'use client';

import { useState, useEffect } from 'react';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import { getLocations, type Location } from '@/actions/locations/getLocations';

export default function LocationsPage() {
	const [locations, setLocations] = useState<Location[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const loadLocations = async () => {
			try {
				const locationsData = await getLocations();
				setLocations(locationsData);
			} catch (error) {
				console.error('Error loading locations:', error);
			} finally {
				setIsLoading(false);
			}
		};
		loadLocations();
	}, []);

	return (
		<div className='min-h-screen bg-gradient-to-br from-red-50/30 via-orange-50/20 to-yellow-50/30 dark:from-red-950/10 dark:via-orange-950/10 dark:to-yellow-950/10'>
			{/* Header Section */}
			<section className='relative overflow-hidden bg-gradient-to-br from-red-600/10 via-orange-500/10 to-yellow-500/10 dark:from-red-900/20 dark:via-orange-900/20 dark:to-yellow-900/20'>
				<div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f59e0b" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")] opacity-30'></div>

				<div className='relative container mx-auto px-4 py-12 sm:py-16 lg:py-20'>
					<div className='text-center space-y-4'>
						<div className='inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-2xl sm:rounded-3xl mb-4 shadow-lg'>
							<MapPin className='w-8 h-8 sm:w-10 sm:h-10 text-white' />
						</div>
						<h1 className='text-4xl sm:text-5xl lg:text-6xl font-black leading-tight'>
							<span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
								Our Locations
							</span>
						</h1>
						<p className='text-lg sm:text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed'>
							Find us at our convenient locations. Visit us or order for delivery!
						</p>
						<div className='w-32 h-1 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mx-auto rounded-full mt-4'></div>
					</div>
				</div>
			</section>

			{/* Locations List */}
			<main className='container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16'>
				{isLoading ? (
					<div className='flex flex-col justify-center items-center h-48 sm:h-64 space-y-4'>
						<div className='relative'>
							<div className='w-12 h-12 sm:w-16 sm:h-16 rounded-full border-4 border-orange-200 dark:border-orange-800'></div>
							<div className='absolute top-0 left-0 w-12 h-12 sm:w-16 sm:h-16 rounded-full border-4 border-red-500 border-t-transparent animate-spin'></div>
						</div>
						<p className='text-base sm:text-lg font-medium text-gray-600 dark:text-gray-300 text-center'>
							Loading locations...
						</p>
					</div>
				) : locations.length === 0 ? (
					<div className='text-center py-16 sm:py-20'>
						<MapPin className='w-16 h-16 sm:w-20 sm:h-20 text-gray-400 mx-auto mb-4' />
						<h3 className='text-2xl sm:text-3xl font-bold text-gray-600 dark:text-gray-400 mb-2'>
							No Locations Available
						</h3>
						<p className='text-gray-500 dark:text-gray-500'>
							Check back soon for our locations!
						</p>
					</div>
				) : (
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8'>
						{locations.map((location) => (
							<div
								key={location.id}
								className='bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-xl transition-all duration-200'
							>
								{/* Location Image */}
								{location.image ? (
									<div className='relative w-full h-48 sm:h-56 overflow-hidden'>
										<img
											src={location.image.url}
											alt={location.image.alternativeText || location.name}
											className='w-full h-full object-cover transition-transform duration-300 hover:scale-105'
										/>
										<div className='absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent'></div>
									</div>
								) : (
									<div className='relative w-full h-48 sm:h-56 bg-gradient-to-br from-red-100 via-orange-100 to-yellow-100 dark:from-red-900/30 dark:via-orange-900/30 dark:to-yellow-900/30 flex items-center justify-center'>
										<MapPin className='w-16 h-16 sm:w-20 sm:h-20 text-orange-500 dark:text-orange-400' />
									</div>
								)}

								{/* Location Details */}
								<div className='p-6 sm:p-8'>
									<h3 className='text-xl sm:text-2xl font-black text-gray-900 dark:text-gray-100 mb-4'>
										{location.name}
									</h3>

									<div className='space-y-4'>
										{/* Address */}
										<div className='flex items-start space-x-3'>
											<div className='w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center flex-shrink-0 mt-1'>
												<MapPin className='w-5 h-5 text-red-600 dark:text-red-400' />
											</div>
											<div className='flex-1'>
												<p className='text-gray-700 dark:text-gray-300 font-medium leading-relaxed'>
													{location.address}
												</p>
											</div>
										</div>

										{/* Phone */}
										{location.phone && (
											<div className='flex items-start space-x-3'>
												<div className='w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center flex-shrink-0 mt-1'>
													<Phone className='w-5 h-5 text-orange-600 dark:text-orange-400' />
												</div>
												<div className='flex-1'>
													<a
														href={`tel:${location.phone}`}
														className='text-gray-700 dark:text-gray-300 font-medium hover:text-orange-600 dark:hover:text-orange-400 transition-colors'
													>
														{location.phone}
													</a>
													<p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
														24/7 Order Hotline
													</p>
												</div>
											</div>
										)}

										{/* Hours */}
										<div className='flex items-start space-x-3'>
											<div className='w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center flex-shrink-0 mt-1'>
												<Clock className='w-5 h-5 text-yellow-600 dark:text-yellow-400' />
											</div>
											<div className='flex-1'>
												<p className='text-gray-700 dark:text-gray-300 font-medium'>
													11AM - 11PM
												</p>
												<p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
													Daily Delivery Hours
												</p>
											</div>
										</div>

										{/* Email */}
										{location.email && (
											<div className='flex items-start space-x-3'>
												<div className='w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center flex-shrink-0 mt-1'>
													<Mail className='w-5 h-5 text-purple-600 dark:text-purple-400' />
												</div>
												<div className='flex-1'>
													<a
														href={`mailto:${location.email}`}
														className='text-gray-700 dark:text-gray-300 font-medium hover:text-orange-600 dark:hover:text-orange-400 transition-colors break-all'
													>
														{location.email}
													</a>
													<p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
														Customer Support
													</p>
												</div>
											</div>
										)}
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</main>
		</div>
	);
}

