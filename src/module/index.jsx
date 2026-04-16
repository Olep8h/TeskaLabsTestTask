import { Module } from "asab_webui_components";

import { TableScreen } from './screens/TableScreen.jsx';
import { LazyDetailScreen } from './screens/LazyDetailScreen.jsx';

export default class TableApplicationModule extends Module {
	constructor(app) {
		super(app, "TableApplicationModule");

		app.Router.addRoute({
			path: "/",
			end: true,
			name: 'Table',
			component: TableScreen,
		});

		app.Router.addRoute({
			path: "/detail/:id",
			end: true,
			name: 'Detail',
			component: LazyDetailScreen,
		});

		app.Navigation.addItem({
			name: "Table",
			icon: 'bi bi-table',
			url: "/",
		});
	}
}
