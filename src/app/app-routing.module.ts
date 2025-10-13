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
import { ContratoComponent } from './Paginas/Persona/contrato/contrato.component';
import { DireccionComponent } from './Paginas/Persona/direccion/direccion.component';
import { GestionesComponent } from './Paginas/Persona/gestiones/gestiones.component';
import { ClientecontratoComponent } from './Paginas/Persona/clientecontrato/clientecontrato.component';
import { GestionesrealizadasComponent } from './Paginas/Persona/gestionesrealizadas/gestionesrealizadas.component';
import { PlanservicioComponent } from './Paginas/Administracion/planservicio/planservicio.component';
import { ProductoservicioComponent } from './Paginas/Administracion/productoservicio/productoservicio.component';
import { CabeceradocumnetosComponent } from './Paginas/Persona/cabeceradocumnetos/cabeceradocumnetos.component';
import { InformacionsriComponent } from './Paginas/Persona/informacionsri/informacionsri.component';
import { ContratogeneradoComponent } from './Paginas/Persona/contratogenerado/contratogenerado.component';
import { ContratosporgenerarComponent } from './Paginas/Persona/contratosporgenerar/contratosporgenerar.component';
import { CalificadorComponent } from './Paginas/Administracion/calificador/calificador.component';
import { ScoreComponent } from './Paginas/Administracion/score/score.component';
import { RolEstadoComponent } from './Paginas/Administracion/rol-estado/rol-estado.component';
import { RolEstadoSeguimientoComponent } from './Paginas/Administracion/rol-estado-seguimiento/rol-estado-seguimiento.component';
import { ContratovendidoComponent } from './Paginas/Persona/contratovendido/contratovendido.component';
import { CargaComponent } from './Paginas/Independientes/carga/carga.component';
import { LeadsComponent } from './Paginas/Persona/leads/leads.component';
import { BasedatosComponent } from './Paginas/Persona/basedatos/basedatos.component';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'inicio', component: InicioComponent, canActivate: [TokenGuard] },
  { path: 'inicio/:id/:val', component: InicioComponent, canActivate: [TokenGuard] },
  { path: 'tiposervicio', component: TipoServicioComponent, canActivate: [TokenGuard] },
  { path: 'menus', component: MenusComponent, canActivate: [TokenGuard] },
  { path: 'perfil', component: PerfilComponent, canActivate: [TokenGuard] },
  { path: 'administracion', component: AdministracionComponent, canActivate: [TokenGuard] },
  { path: 'peradmin', component: PeradminComponent, canActivate: [TokenGuard] },
  { path: 'peradmin/:id', component: PeradminComponent, canActivate: [TokenGuard] },
  { path: 'gestores', component: GestoresComponent, canActivate: [TokenGuard] },
  { path: 'roles', component: RolesComponent, canActivate: [TokenGuard] },
  { path: 'servicio', component: ServicioComponent, canActivate: [TokenGuard] },
  //{ path: 'leads', component: LeadsComponent, canActivate: [TokenGuard] },
  //{ path: 'basedatos', component: BasedatosComponent, canActivate: [TokenGuard] },
  { path: 'usuarios', component: UsuariosComponent, canActivate: [TokenGuard] },
  { path: 'direccion', component: DireccionComponent, canActivate: [TokenGuard] },
  { path: 'estado', component: EstadoComponent, canActivate: [TokenGuard] },
  { path: 'estadoseguimiento', component: EstadoseguimientoComponent, canActivate: [TokenGuard] },
  { path: 'tipocorreo', component: TipocorreoComponent, canActivate: [TokenGuard] },
  { path: 'tipotelefono', component: TipotelefonoComponent, canActivate: [TokenGuard] },
  { path: 'tipodireccion', component: TipodireccionComponent, canActivate: [TokenGuard] },
  { path: 'tipolead', component: TipoleadComponent, canActivate: [TokenGuard] },
  { path: 'paises', component: PaisesComponent, canActivate: [TokenGuard] },
  { path: 'provincias', component: ProvinciasComponent, canActivate: [TokenGuard] },
  { path: 'cantones', component: CantonesComponent, canActivate: [TokenGuard] },
  { path: 'parroquias', component: ParroquiasComponent, canActivate: [TokenGuard] },
  { path: 'persona', component: PersonaComponent, canActivate: [TokenGuard] },
  { path: 'telefono', component: TelefonoComponent, canActivate: [TokenGuard] },
  { path: 'correo', component: CorreoComponent, canActivate: [TokenGuard] },
  { path: 'gestionesrealizadas', component: GestionesrealizadasComponent, canActivate: [TokenGuard] },
  { path: 'contrato', component: ContratoComponent, canActivate: [TokenGuard] },
  { path: 'contrato/:id', component: ContratoComponent, canActivate: [TokenGuard] },
  { path: 'contrato/:id/:ges', component: ContratoComponent, canActivate: [TokenGuard] },
  { path: 'contrato/:per/:serv/:ges/:ultges', component: ContratoComponent, canActivate: [TokenGuard] },
  { path: 'gestiones', component: GestionesComponent, canActivate: [TokenGuard] },
  { path: 'gestiones/:id', component: GestionesComponent, canActivate: [TokenGuard] },
  { path: 'gestiones/:per/:serv/:ges', component: GestionesComponent, canActivate: [TokenGuard] },
  { path: 'gestiones/:per/:serv/:ges/:ruc', component: GestionesComponent, canActivate: [TokenGuard] },
  { path: 'personagestorservicio', component: PersonagestorservicioComponent, canActivate: [TokenGuard] },
  { path: 'clientecontrato', component: ClientecontratoComponent, canActivate: [TokenGuard] },
  // { path: 'clientecontrato/:idcont/:ruc/:perid/:gesid', component: ClientecontratoComponent, canActivate: [TokenGuard] },
  // { path: 'clientecontrato/:conid/:per/:serv/:gesidg/:idgest', component: ClientecontratoComponent, canActivate: [TokenGuard] },
  { path: 'clientecontrato/:contid/:ruc/:perid/:gesid', component: ClientecontratoComponent, canActivate: [TokenGuard] },
  { path: 'clientecontrato/:pnumerico/:per/:serv/:gesidg/:idgest', component: ClientecontratoComponent, canActivate: [TokenGuard] },
  { path: 'clientecontrato/:pnumerico/:per/:idges', component: ClientecontratoComponent, canActivate: [TokenGuard] },
  { path: 'clientecontrato/:contid/:gesidg', component: ClientecontratoComponent, canActivate: [TokenGuard] },
  { path: 'clientecontrato/:pnumerico', component: ClientecontratoComponent, canActivate: [TokenGuard] },
  { path: 'planservicio', component: PlanservicioComponent, canActivate: [TokenGuard] },
  { path: 'productoservicio', component: ProductoservicioComponent, canActivate: [TokenGuard] },
  { path: 'gestionar/basedatos', component: BasedatosComponent, canActivate: [TokenGuard] },
  { path: 'gestionar/leads', component: LeadsComponent, canActivate: [TokenGuard] },
  { path: 'gestionar/gestiones', component: GestionesComponent, canActivate: [TokenGuard] },
  { path: 'gestionar/nuevaGestion', component: GestionesComponent, canActivate: [TokenGuard] },
  { path: 'contratos/contratosgenerados', component: ContratoComponent, canActivate: [TokenGuard] },
  { path: 'contratos/contratosgenerados/:pnumerico/:per/:serv/:ges/:ultges', component: ContratoComponent, canActivate: [TokenGuard] },
  { path: 'contratos/contratosgenerados/:pnumerico/:per/:serv/:ges', component: ContratoComponent, canActivate: [TokenGuard] },
  { path: 'contratos/contratosgenerados/:pnumerico/:per/:idges', component: ContratoComponent, canActivate: [TokenGuard] },
  { path: 'contratos/contratosporgenerar', component: ContratosporgenerarComponent, canActivate: [TokenGuard] },
  { path: 'informacionsri', component: InformacionsriComponent, canActivate: [TokenGuard] },
  { path: 'calificador', component: CalificadorComponent, canActivate: [TokenGuard] },
  { path: 'score', component: ScoreComponent, canActivate: [TokenGuard] },
  { path: 'rol-estado', component: RolEstadoComponent, canActivate: [TokenGuard] },
  { path: 'rol-estado-seguimiento', component: RolEstadoSeguimientoComponent, canActivate: [TokenGuard] },
  { path: 'contrato-vendido', component: ContratovendidoComponent, canActivate: [TokenGuard] },
  { path: 'contratos/contratovendido', component: ContratovendidoComponent, canActivate: [TokenGuard] },
  { path: 'cargar', component: CargaComponent, canActivate: [TokenGuard] }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}

export const routingComponent = [
  LoginComponent,
  InicioComponent,
  PerfilComponent,
  AdministracionComponent,
  PeradminComponent,
  GestoresComponent,
  UsuariosComponent,
  DireccionComponent,
  RolesComponent,
  MenusComponent,
  TipoServicioComponent,
  ServicioComponent,
  EstadoComponent,
  EstadoseguimientoComponent,
  TipocorreoComponent,
  TipotelefonoComponent,
  TipodireccionComponent,
  TipoleadComponent,
  PaisesComponent,
  ProvinciasComponent,
  CantonesComponent,
  ParroquiasComponent,
  PersonaComponent,
  TelefonoComponent,
  CorreoComponent,
  TelefonoComponent,
  PersonagestorservicioComponent,
  GestionesrealizadasComponent,
  ContratoComponent,
  GestionesComponent,
  ClientecontratoComponent,
  PlanservicioComponent,
  ProductoservicioComponent,
  InformacionsriComponent,
  RolEstadoComponent,
  RolEstadoSeguimientoComponent,ContratovendidoComponent,CargaComponent
];