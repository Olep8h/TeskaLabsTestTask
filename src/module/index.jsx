import { Module } from "asab_webui_components";

import { UsersTableScreen } from './features/users-table/routes/UsersTableScreen.jsx';
import { LazyUserDetailScreen } from './features/users-table/routes/LazyUserDetailScreen.jsx';
import { LazyWeatherTableScreen } from './features/weather-table/routes/LazyWeatherTableScreen.jsx';

export default class TableApplicationModule extends Module {
	constructor(app) {
		super(app, "TableApplicationModule");

		app.Router.addRoute({
			path: "/",
			end: true,
			name: 'Users Table',
			component: UsersTableScreen,
		});

		app.Router.addRoute({
			path: "/detail/:id",
			end: true,
			name: 'Detail',
			component: LazyUserDetailScreen,
		});

		app.Router.addRoute({
			path: '/weather',
			end: true,
			name: 'Weather Table',
			component: LazyWeatherTableScreen,
		});

		app.Navigation.addItem({
			name: 'Users Table',
			icon: 'bi bi-table',
			url: "/",
		});

		app.Navigation.addItem({
			name: 'Weather Table',
			icon: 'bi bi-cloud-sun',
			url: '/weather',
		});
	}
}
