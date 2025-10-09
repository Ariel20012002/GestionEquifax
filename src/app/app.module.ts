import { LOCALE_ID, NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule, routingComponent } from './app-routing.module';
import { AppComponent } from './app.component';
import { FooterComponent } from './Plantillas/footer/footer.component';
import { HeaderComponent } from './Plantillas/header/header.component';
import { SidebarComponent } from './Plantillas/sidebar/sidebar.component';
import { CarouselModule } from 'ngx-bootstrap/carousel';
import { HTTP_INTERCEPTORS, provideHttpClient, withFetch } from '@angular/common/http';
import { AuthInterceptorService } from './Control/jwt-interceptor.interceptor';
import { HashLocationStrategy, LocationStrategy, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { HttpClientModule } from '@angular/common/http';
import { UsuariosComponent } from './Paginas/Administracion/usuarios/usuarios.component';
import { GestoresComponent } from './Paginas/Administracion/gestores/gestores.component';
import { RolesComponent } from './Paginas/Administracion/roles/roles.component';
import { MenusComponent } from './Paginas/Administracion/menus/menus.component';
import { ServicioComponent } from './Paginas/Administracion/servicio/servicio.component';
import { EstadoComponent } from './Paginas/Administracion/estado/estado.component';
import { EstadoseguimientoComponent } from './Paginas/Administracion/estadoseguimiento/estadoseguimiento.component';
import { TipocorreoComponent } from './Paginas/Administracion/tipocorreo/tipocorreo.component';
import { TipotelefonoComponent } from './Paginas/Administracion/tipotelefono/tipotelefono.component';
import { TipodireccionComponent } from './Paginas/Administracion/tipodireccion/tipodireccion.component';
import { TipoleadComponent } from './Paginas/Administracion/tipolead/tipolead.component';
import { PersonaComponent } from './Paginas/Persona/persona/persona.component';
import { CorreoComponent } from './Paginas/Persona/correo/correo.component';
import { TelefonoComponent } from './Paginas/Persona/telefono/telefono.component';
import { PaisesComponent } from './Paginas/Administracion/paises/paises.component';
import { ProvinciasComponent } from './Paginas/Administracion/provincias/provincias.component';
import { CantonesComponent } from './Paginas/Administracion/cantones/cantones.component';
import { ParroquiasComponent } from './Paginas/Administracion/parroquias/parroquias.component';
import { PersonagestorservicioComponent } from './Paginas/Administracion/personagestorservicio/personagestorservicio.component';
import { ContratoComponent } from './Paginas/Persona/contrato/contrato.component';
import { DireccionComponent } from './Paginas/Persona/direccion/direccion.component';
import { GestionesComponent } from './Paginas/Persona/gestiones/gestiones.component';
import { ClientecontratoComponent } from './Paginas/Persona/clientecontrato/clientecontrato.component';
import { CabeceradocumnetosComponent } from './Paginas/Persona/cabeceradocumnetos/cabeceradocumnetos.component';
import { GestionesrealizadasComponent } from './Paginas/Persona/gestionesrealizadas/gestionesrealizadas.component';
import { ContratogeneradoComponent } from './Paginas/Persona/contratogenerado/contratogenerado.component';
import { ProductoservicioComponent } from './Paginas/Administracion/productoservicio/productoservicio.component';
import { PlanservicioComponent } from './Paginas/Administracion/planservicio/planservicio.component';
import { InformacionsriComponent } from './Paginas/Persona/informacionsri/informacionsri.component';
import { ContratosporgenerarComponent } from './Paginas/Persona/contratosporgenerar/contratosporgenerar.component';
import { CalificadorComponent } from './Paginas/Administracion/calificador/calificador.component';
import { ScoreComponent } from './Paginas/Administracion/score/score.component';
import { RolEstadoComponent } from './Paginas/Administracion/rol-estado/rol-estado.component';
import { RolEstadoSeguimientoComponent } from './Paginas/Administracion/rol-estado-seguimiento/rol-estado-seguimiento.component';
import { CargaComponent } from './Paginas/Independientes/carga/carga.component';
import { SafeHtmlPipe } from './Control/safe-html.pipe';
import { LeadsComponent } from './Paginas/Persona/leads/leads.component';
import { BasedatosComponent } from './Paginas/Persona/basedatos/basedatos.component';

registerLocaleData(localeEs);
@NgModule({
  declarations: [
    AppComponent,
    FooterComponent,
    HeaderComponent,
    SidebarComponent,
    routingComponent,
    UsuariosComponent,
    GestoresComponent,
    RolesComponent,
    MenusComponent,
    ServicioComponent,
    EstadoseguimientoComponent,
    TipocorreoComponent,
    TipotelefonoComponent,
    TipodireccionComponent,
    TipoleadComponent,
    PersonaComponent,
    CorreoComponent,
    TelefonoComponent,
    PaisesComponent,
    ProvinciasComponent,
    CantonesComponent,
    ParroquiasComponent,
    PersonagestorservicioComponent,
    ContratoComponent,
    DireccionComponent,
    GestionesComponent,
    EstadoComponent,
    ClientecontratoComponent,
    CabeceradocumnetosComponent,
    GestionesrealizadasComponent,
    ContratogeneradoComponent,
    ProductoservicioComponent,
    PlanservicioComponent,
    InformacionsriComponent,
    ContratosporgenerarComponent,
    CalificadorComponent,
    ScoreComponent,
    RolEstadoComponent,
    RolEstadoSeguimientoComponent,
    CargaComponent,
    SafeHtmlPipe,
    LeadsComponent,
    BasedatosComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    CarouselModule.forRoot(),
    NgbModule,
    NgxExtendedPdfViewerModule,
    NgbDatepickerModule,
    HttpClientModule
  ],
  exports: [    
    ReactiveFormsModule,
    FormsModule,
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'es' },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptorService,
      multi: true,
    },

    { provide: LocationStrategy, useClass: HashLocationStrategy },
    provideClientHydration(),
    SafeHtmlPipe
    //provideHttpClient(withFetch())
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
