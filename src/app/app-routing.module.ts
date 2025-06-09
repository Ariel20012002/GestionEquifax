import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Login/login/login.component';
import { InicioComponent } from './Vistas/inicio/inicio.component';
import { PerfilComponent } from './Paginas/Extras/perfil/perfil.component';
import { TokenGuard } from './Control/token.guard';
import { AdministracionComponent } from './Paginas/Administracion/administracion/administracion.component';
import { PeradminComponent } from './Paginas/Persona/peradmin/peradmin.component';
import { UsuariosComponent } from './Paginas/Administracion/usuarios/usuarios.component';
import { RolesComponent } from './Paginas/Administracion/roles/roles.component';
import { MenusComponent } from './Paginas/Administracion/menus/menus.component';
import { TipoServicioComponent } from './Paginas/Administracion/tiposervicio/tiposervicio.component';
import { ServicioComponent } from './Paginas/Administracion/servicio/servicio.component';
import { GestoresComponent } from './Paginas/Administracion/gestores/gestores.component';
import { EstadoComponent } from './Paginas/Administracion/estado/estado.component';
import { EstadoseguimientoComponent } from './Paginas/Administracion/estadoseguimiento/estadoseguimiento.component';
import { TipocorreoComponent } from './Paginas/Administracion/tipocorreo/tipocorreo.component';
import { TipodireccionComponent } from './Paginas/Administracion/tipodireccion/tipodireccion.component';
import { TipotelefonoComponent } from './Paginas/Administracion/tipotelefono/tipotelefono.component';
import { TipoleadComponent } from './Paginas/Administracion/tipolead/tipolead.component';
import { PaisesComponent } from './Paginas/Administracion/paises/paises.component';
import { PersonaComponent } from './Paginas/Persona/persona/persona.component';
import { ProvinciasComponent } from './Paginas/Administracion/provincias/provincias.component';
import { CantonesComponent } from './Paginas/Administracion/cantones/cantones.component';
import { ParroquiasComponent } from './Paginas/Administracion/parroquias/parroquias.component';
import { TelefonoComponent } from './Paginas/Persona/telefono/telefono.component';
import { CorreoComponent } from './Paginas/Persona/correo/correo.component';
import { PersonagestorservicioComponent } from './Paginas/Administracion/personagestorservicio/personagestorservicio.component';
import { GestionesasignadasComponent } from './Paginas/Persona/gestionesasignadas/gestionesasignadas.component';
import { NuevagestionComponent } from './Paginas/Persona/nuevagestion/nuevagestion.component';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'inicio', component: InicioComponent, canActivate: [TokenGuard]},
  { path: 'inicio/:id/:val', component: InicioComponent, canActivate: [TokenGuard]},
  { path: 'tiposervicio', component: TipoServicioComponent, canActivate: [TokenGuard]},
  { path: 'menus', component: MenusComponent, canActivate: [TokenGuard]},
  { path: 'perfil', component: PerfilComponent, canActivate: [TokenGuard]},
  { path: 'administracion', component: AdministracionComponent, canActivate: [TokenGuard]},
  { path: 'peradmin', component: PeradminComponent, canActivate: [TokenGuard]},
  { path: 'gestores', component: GestoresComponent, canActivate: [TokenGuard]},
  { path: 'peradmin/:id', component: PeradminComponent, canActivate: [TokenGuard]},
  { path: 'roles', component: RolesComponent, canActivate: [TokenGuard]},
  { path: 'servicio', component: ServicioComponent, canActivate: [TokenGuard]},
  { path: 'usuarios', component: UsuariosComponent, canActivate: [TokenGuard]},
  { path: 'estado', component: EstadoComponent, canActivate: [TokenGuard]},
  { path: 'estadoseguimiento', component: EstadoseguimientoComponent, canActivate: [TokenGuard]},
  { path: 'tipocorreo', component: TipocorreoComponent, canActivate: [TokenGuard]},
  { path: 'tipotelefono', component: TipotelefonoComponent, canActivate: [TokenGuard]},
  { path: 'tipodireccion', component: TipodireccionComponent, canActivate: [TokenGuard]},
  { path: 'estado', component: EstadoComponent, canActivate: [TokenGuard]},
  { path: 'estadoseguimiento', component: EstadoseguimientoComponent, canActivate: [TokenGuard]},
  { path: 'tipocorreo', component: TipocorreoComponent, canActivate: [TokenGuard]},
  { path: 'tipotelefono', component: TipotelefonoComponent, canActivate: [TokenGuard]},
  { path: 'tipodireccion', component: TipodireccionComponent, canActivate: [TokenGuard]},
  { path: 'tipolead', component: TipoleadComponent, canActivate: [TokenGuard]},
  { path: 'persona', component: PersonaComponent, canActivate: [TokenGuard]},
  { path: 'estado', component: EstadoComponent, canActivate: [TokenGuard]},
  { path: 'estadoseguimiento', component: EstadoseguimientoComponent, canActivate: [TokenGuard]},
  { path: 'tipocorreo', component: TipocorreoComponent, canActivate: [TokenGuard]},
  { path: 'tipotelefono', component: TipotelefonoComponent, canActivate: [TokenGuard]},
  { path: 'tipodireccion', component: TipodireccionComponent, canActivate: [TokenGuard]},
  { path: 'estado', component: EstadoComponent, canActivate: [TokenGuard]},
  { path: 'estadoseguimiento', component: EstadoseguimientoComponent, canActivate: [TokenGuard]},
  { path: 'tipocorreo', component: TipocorreoComponent, canActivate: [TokenGuard]},
  { path: 'tipotelefono', component: TipotelefonoComponent, canActivate: [TokenGuard]},
  { path: 'tipodireccion', component: TipodireccionComponent, canActivate: [TokenGuard]},
  { path: 'tipolead', component: TipoleadComponent, canActivate: [TokenGuard]},
  { path: 'paises', component: PaisesComponent, canActivate: [TokenGuard]},
  { path: 'provincias', component: ProvinciasComponent, canActivate: [TokenGuard]},
  { path: 'cantones', component: CantonesComponent, canActivate: [TokenGuard]},
  { path: 'parroquias', component: ParroquiasComponent, canActivate: [TokenGuard]},
  { path: 'telefono', component: TelefonoComponent, canActivate: [TokenGuard]},
  { path: 'correo', component: CorreoComponent, canActivate:[TokenGuard]},
  { path: 'personagestorservicio', component: PersonagestorservicioComponent, canActivate:[TokenGuard]},
  { path: 'gestionesasignadas', component: GestionesasignadasComponent, canActivate:[TokenGuard]},
  { path: 'gestionesasignadas/:id', component: GestionesasignadasComponent, canActivate:[TokenGuard]},
  { path: 'gestionesasignadas/:per/:serv/:ges', component: GestionesasignadasComponent, canActivate:[TokenGuard]},
  { path: 'nuevagestion', component: NuevagestionComponent, canActivate:[TokenGuard]}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

export const routingComponent = [
  LoginComponent,
  GestoresComponent,
  InicioComponent,
  AdministracionComponent,
  PerfilComponent,
  PeradminComponent,
  RolesComponent,
  UsuariosComponent,
  MenusComponent,
  ServicioComponent,
  TipoServicioComponent,
  EstadoComponent,
  EstadoseguimientoComponent,
  TipocorreoComponent,
  TipotelefonoComponent,
  TipodireccionComponent,
  TipoleadComponent,
  PersonaComponent,
  TipoleadComponent, 
  PaisesComponent,
  ProvinciasComponent,
  CantonesComponent,
  ParroquiasComponent,
  TelefonoComponent,
  PersonagestorservicioComponent,
  NuevagestionComponent,
  GestionesasignadasComponent
];